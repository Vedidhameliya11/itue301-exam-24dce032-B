# MediSlot Clinic Appointment Booking System

Initial project scaffold for the ITUE301 practical examination. Task-specific
features and the required measurement tables will be added after the complete
task prompts are available.

## Project structure

- `frontend/` - React client
- `backend/` - Express API and Mongoose data layer

## Run locally

1. Install Node.js and MongoDB.
2. Copy `.env.example` to `backend/.env` and set `MONGO_URI` and
   `JWT_SECRET`.
3. In `backend/`, run `npm install`, then `npm start`.
4. In `frontend/`, run `npm install`, then `npm run dev`.

The backend listens on port `5000` by default. Never commit the real `.env`
file.
