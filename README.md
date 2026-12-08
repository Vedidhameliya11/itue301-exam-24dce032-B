# MediSlot Clinic Appointment Booking System

MediSlot is a clinic appointment booking and tracking application for the
ITUE301 practical examination.

## Project structure

- `frontend/` - React client
- `backend/` - Express API and Mongoose data layer

## Run locally

1. Install Node.js and MongoDB.
2. Copy `.env.example` to `backend/.env`. Set a private, random `JWT_SECRET`
   and confirm `MONGO_URI` points to your MongoDB instance.
3. In `backend/`, run `npm install`, then `npm run seed`, then `npm start`.
   The seed command upserts 13 doctors, creates 20 sample appointments and a
   sample patient if needed, and migrates legacy plural collection names
   without discarding existing records.
4. Create `frontend/.env.local` with
   `VITE_API_URL=http://localhost:5000/api/v1`.
5. In `frontend/`, run `npm install`, then `npm run dev`.

The backend listens on port `5000` by default. The frontend consumes the
API at `http://localhost:5000/api/v1`; Vite prints the frontend URL when it
starts (usually `http://localhost:5173`). Never commit real `.env` files.

## Frontend and API

The React client has a branded landing page and logo, patient registration
and login, protected booking and appointment pages, a doctor-only lazy-loaded
panel with sequential status controls, an admin-only doctor application review
page, and reusable appointment cards. The landing page is `/`, login is
`/login`, and signup is `/signup`. Patients can register directly; doctor
applicants provide a specialization and consultation fee, then wait for admin
approval before receiving the doctor role and a linked Doctor profile.

To provision the first admin, create a normal patient account and, from
`backend/`, run `npm run promote-admin -- your-email@example.com`. Log out and
back in, then use the Admin panel to approve or reject doctor applications.
Approved doctors must log in again to access `/doctor`; their queue and status
updates are scoped to their linked Doctor profile.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | API health check |
| `POST` | `/api/v1/auth/register` | Public | Register a patient or submit a doctor application |
| `POST` | `/api/v1/auth/login` | Public | Log in and receive a one-hour JWT |
| `GET` | `/api/v1/admin/doctor-applications` | Admin | List pending doctor applications |
| `PATCH` | `/api/v1/admin/doctor-applications/:userId` | Admin | Approve or reject a doctor application |
| `GET` | `/api/v1/doctors` | Public | List doctors (`X-Cache: MISS` or `HIT`) |
| `PATCH` | `/api/v1/doctors/:id` | Approved Doctor | Toggle own doctor profile availability |
| `POST` | `/api/v1/appointments` | Patient | Book an appointment |
| `GET` | `/api/v1/appointments/my` | Patient | List the signed-in patient's appointments |
| `GET` | `/api/v1/appointments/doctor` | Approved Doctor | List appointments assigned to the signed-in doctor |
| `PATCH` | `/api/v1/appointments/:id/cancel` | Patient | Cancel an owned appointment |
| `PATCH` | `/api/v1/appointments/:id/status` | Approved Doctor | Advance status for an assigned appointment |

Appointment input is validated before database access. The API calculates
video consultation fees, prevents booking an occupied active slot, restricts
cancellation to the appointment owner, and allows approved doctors to move
only their assigned appointments forward one status at a time.

The physical MongoDB collection names are exactly `User`, `Doctor`, and
`Appointment`. User roles are `patient`, `doctor`, and `admin`; passwords are
stored as hashes. The seed patient's random password is not available for
login; create a normal patient account through `/signup`. Sample appointment
numbers use the same `MS`-plus-digits format as appointments booked in the app.

## API design and caching

The API follows Richardson Maturity Model Level 2: it exposes resource-based
URLs, uses HTTP methods for actions, and returns meaningful HTTP status codes.
It does not implement hypermedia controls, so it is not Level 3.

The doctors list is cached in-process for 60 seconds. Three repeated local
smoke-test requests of each type produced these request-logger timings:

| Cache result | Samples (ms) | Average (ms) |
| --- | --- | ---: |
| `MISS` | 5.58, 2.90, 3.74 | 4.07 |
| `HIT` | 0.57, 0.51, 1.07 | 0.72 |

This local run shows cache hits averaging about 5.7 times faster; timings vary
by machine and load. A doctor availability update invalidates the cache.

Appointment creation emits a reminder event without waiting for the reminder
timer. In the local verification log, `[POST] /api/v1/appointments [201]`
completed in `46.40 ms`, followed by the matching `[REMINDER] done` log about
two seconds after `[REMINDER] start`.

For horizontal scaling, each process would otherwise have its own NodeCache,
so replace it with a shared cache such as Redis and coordinate invalidation.
The in-process event emitter is not shared or durable; use a message broker
and worker queue for reminders. Keep API instances stateless and enforce slot
uniqueness/reservation atomically in the database to prevent cross-instance
booking races.

## Doctor panel bundle measurement

Production build output before and after splitting `DoctorPanel` with
`React.lazy` and `Suspense` (minified sizes reported by Vite):

| Build | Main JavaScript | DoctorPanel JavaScript |
| --- | ---: | ---: |
| Before lazy loading | 204.90 kB (66.18 kB gzip), includes DoctorPanel | Not split |
| After lazy loading | 205.97 kB (66.68 kB gzip) | 0.32 kB (0.22 kB gzip), separate chunk |

The lazy build emits the doctor panel separately, so the component is fetched
only when its route is opened. Because the panel is small, this split increases
the main bundle by 1.07 kB (0.50 kB gzip) in this build; lazy loading provides
route isolation rather than a total bundle-size reduction here. A DevTools
Slow 3G network capture still needs to be collected for the examination
evidence.
