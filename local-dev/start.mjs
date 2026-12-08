// Starts a local MongoDB, the backend and the website. Stop with Ctrl+C.
// Data is kept in local-dev/data.
import { spawn } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { MongoMemoryServer } from "mongodb-memory-server";

const root = fileURLToPath(new URL("..", import.meta.url));
const dbPath = join(root, "local-dev/data/mongo");
const MONGO_PORT = 27018; // must match MONGO_URI in new-backend/.env
mkdirSync(dbPath, { recursive: true });

console.log("Starting MongoDB (the first run may download it)...");
const mongo = await MongoMemoryServer.create({
  instance: { ip: "127.0.0.1", port: MONGO_PORT, dbPath, storageEngine: "wiredTiger" },
});
if (mongo.instanceInfo.port !== MONGO_PORT) {
  await mongo.stop({ doCleanup: false });
  throw new Error(`Port ${MONGO_PORT} is already in use`);
}

// The caller's PORT must not leak into the backend, which uses 3000.
const { PORT, ...env } = process.env;
const children = [];
const run = (name, folder, args) => {
  const child = spawn(process.execPath, args, { cwd: join(root, folder), env });
  const log = (data) => String(data).trimEnd().split(/\r?\n/).forEach((l) => console.log(`[${name}] ${l}`));
  child.stdout.on("data", log);
  child.stderr.on("data", log);
  child.on("exit", (code) => log(`stopped (code ${code})`));
  children.push(child);
  return child;
};

// Add the project's sample doctors only when there are none: the seed script deletes existing ones.
const { MongoClient } = createRequire(join(root, "new-backend/package.json"))("mongodb");
const client = await MongoClient.connect(`mongodb://127.0.0.1:${MONGO_PORT}`);
const doctors = await client.db("docplus").collection("doctors").countDocuments();
await client.close();
if (doctors === 0) {
  await new Promise((done) => run("seed", "new-backend", ["scripts/seedDoctors.js"]).on("exit", done));
}

run("api", "new-backend", ["server.js"]);
run("web", "frontend", ["node_modules/vite/bin/vite.js", "--port", "5173", "--strictPort"]);

let stopping = false;
const stop = async () => {
  if (stopping) return;
  stopping = true;
  children.forEach((c) => c.kill());
  await mongo.stop({ doCleanup: false });
  process.exit(0);
};
process.on("SIGINT", stop);
process.on("SIGTERM", stop);
