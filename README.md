# DocPlus

A doctor appointment booking website. Patients find a doctor by speciality, book a time slot, and pay online with Razorpay.

Based on [vinit-solanki/DocPlus](https://github.com/vinit-solanki/DocPlus). The original app is their work. My changes are listed below.

## What I changed

- **Protected patient data:** any logged-in user could list every appointment or open one by its ID. Both routes now return only the patient's own appointments.
- **Secured payments:** each appointment is now tied to its own Razorpay order, so a payment can't be reused for another appointment or confirmed by another patient.
- **Cleaned up logging:** removed passwords, login tokens and patient details from the frontend and backend logs.
- **Made the backend address configurable:** the frontend reads it from `VITE_API_BASE_URL` instead of a fixed address.
- **Added a local setup:** one command starts MongoDB, the backend and the website, and adds sample doctors on the first run.

## Features

- Sign up and log in with JWT authentication
- Browse doctors by speciality
- Book an available time slot, or cancel a booking and free the slot
- View your profile and appointments
- Pay for an appointment through Razorpay, with the payment signature checked on the server

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, Tailwind CSS, Axios |
| Backend | Node.js, Express, Mongoose, JWT |
| Database | MongoDB |
| Payments | Razorpay |

## Run it locally

You need Node.js 20.19 or newer. You don't need to install MongoDB: the first run may download it.

1. Clone the project and install its packages:

   ```bash
   git clone https://github.com/vishaLjsx/DocPlus.git
   cd DocPlus
   npm install --prefix new-backend
   npm install --prefix frontend
   npm install --prefix local-dev
   ```

2. Create a file named `new-backend/.env`:

   ```env
   MONGO_URI=mongodb://127.0.0.1:27018/docplus
   JWT_SECRET=replace-with-a-long-random-string
   RAZORPAY_KEY_ID=your-razorpay-test-key-id
   RAZORPAY_KEY_SECRET=your-razorpay-test-key-secret
   ```

   The Razorpay keys are only needed to try payments. Use test keys, not live ones.

3. Start everything:

   ```bash
   npm start --prefix local-dev
   ```

4. Open http://localhost:5173. The backend runs on http://localhost:3000.

Press `Ctrl+C` to stop. Your data stays in `local-dev/data`.

## Main API routes

All routes start with `/api`. Routes marked "Yes" need an `Authorization: Bearer <token>` header.

| Method | Route | Purpose | Login needed |
| --- | --- | --- | --- |
| POST | `/auth/register` | Create an account | No |
| POST | `/auth/login` | Log in and get a token | No |
| GET | `/doctors` | List doctors | No |
| GET | `/doctors/speciality/:speciality` | List doctors by speciality | No |
| GET | `/appointments/my-appointments` | List your appointments | Yes |
| POST | `/appointments` | Book a time slot | Yes |
| PUT | `/appointments/cancel/:id` | Cancel your appointment | Yes |
| POST | `/appointments/create-order` | Start a Razorpay payment | Yes |
| POST | `/appointments/verify-payment` | Check a Razorpay payment | Yes |

## Project structure

```text
frontend/      React website
new-backend/   Express API, database models and sample data
local-dev/     Script that runs everything locally
```

## Known limitations

- There are no automated tests or admin panel yet.

## Credits

Original project by [vinit-solanki](https://github.com/vinit-solanki).
