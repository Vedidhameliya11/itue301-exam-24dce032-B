# MediSlot Clinic Appointment Booking System

MediSlot is a clinic appointment booking and tracking application for the
ITUE301 practical examination.

## Project structure

- `frontend/` - React client
- `backend/` - Express API and Mongoose data layer

## Run locally

1. Install Node.js and MongoDB.
2. Copy `.env.example` to `backend/.env` and set `MONGO_URI` and
   `JWT_SECRET`.
3. In `backend/`, run `npm install`, then `npm start`.
4. Create `frontend/.env.local` with
   `VITE_API_URL=http://localhost:5000/api/v1`.
5. In `frontend/`, run `npm install`, then `npm run dev`.

The backend listens on port `5000` by default. The frontend consumes the
doctors and appointment endpoints described in the examination tasks. Never
commit real `.env` files.

## Frontend and API

The React client provides login, protected booking and appointment pages, a
doctor-only lazy-loaded panel, and reusable appointment cards. It expects the
Express API to provide `POST /api/v1/auth/login`, `GET /api/v1/doctors`,
`GET /api/v1/appointments/my`, `POST /api/v1/appointments`, and
`PATCH /api/v1/appointments/:id/cancel`.

## Doctor panel bundle measurement

Production build output before and after splitting `DoctorPanel` with
`React.lazy` and `Suspense` (minified sizes reported by Vite):

| Build | Main JavaScript | DoctorPanel JavaScript |
| --- | ---: | ---: |
| Before lazy loading | 195.19 kB (63.88 kB gzip) | Included in main bundle |
| After lazy loading | 196.26 kB (64.36 kB gzip) | 0.32 kB (0.22 kB gzip), separate chunk |

The lazy build emits `DoctorPanel-BKHpl4i9.js` separately. The DevTools
Slow 3G network capture is still to be collected after the API is running.
