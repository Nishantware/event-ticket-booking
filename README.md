# Turnstile: Event Ticket Booking System

A full-stack ticket booking application for the Incubyte TDD kata. Users register,
search upcoming events, book tickets and cancel bookings. Admins add, update and
delete events and add seats.



| Layer | Technology |
| --- | --- |
| Backend | Node.js, TypeScript, Express 5, Zod, JWT, bcrypt |
| Database | SQLite (file on disk, through Node's built-in `node:sqlite`) |
| Frontend | React 19, Tailwind CSS 4, React Router, Vite |
| Tests | Vitest, Supertest, React Testing Library |


**Live demo:** https://event-ticket-booking-1-dz1y.onrender.com

### Demo login

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@example.com` | `Admin@2026` |
| User | Register from the app | Choose your own |

> The demo runs on a free plan. It may take about a minute to wake up on the first visit, and the database resets when the service restarts, so test accounts can disappear. The admin account and demo events are recreated automatically.


## Run it locally

**You need Node.js 22.13 or newer** (`node -v`). No database server is required.

Open this folder in VS Code, open a terminal (Terminal > New Terminal) and run:

```bash
npm install      # installs backend and frontend
npm run setup    # creates backend/.env with a random JWT secret
npm run seed     # adds the admin account and demo events
npm run dev      # starts the API and the web app together

To run the two parts separately, use two terminals:
npm run dev -w backend     # backend (API) only, on http://localhost:4000
npm run dev -w frontend    # frontend (web app) only, on http://localhost:5173


Start the backend first, because the frontend sends its API calls to it.

```

Open <http://localhost:5173>. The API runs on <http://localhost:4000>.

The same steps are available in VS Code under Terminal > Run Task.

| Account | How to get it |
| --- | --- |
| Admin | `admin@example.com` / `Admin@12345` (from `backend/.env`; for local use only) |
| User | Register from the app |

Node may print `ExperimentalWarning: SQLite is an experimental feature`. This is expected.

### Production build

```bash
npm run build
npm start        # serves the API and the built frontend on http://localhost:4000
```

### Tests

```bash
npm test               # backend and frontend
npm run test:coverage  # with coverage
```

Results are recorded in [docs/TEST_REPORT.md](docs/TEST_REPORT.md).

## API

Every route except `/api/auth/*` needs `Authorization: Bearer <token>`.
Errors are returned as `{ "error": "message" }`.

| Method and path | Access | Body or query |
| --- | --- | --- |
| `POST /api/auth/register` | public | `{ name, email, password }` |
| `POST /api/auth/login` | public | `{ email, password }` |
| `GET /api/events` | user | upcoming events, soonest first |
| `GET /api/events/search` | user | `name, venue, category, dateFrom, dateTo, minPrice, maxPrice` |
| `POST /api/events` | admin | `{ code, name, venue, category, startsAt, price, seatsAvailable }` |
| `PUT /api/events/:id` | admin | any of the fields above |
| `DELETE /api/events/:id` | admin | |
| `POST /api/events/:id/add-seats` | admin | `{ seats }` |
| `POST /api/events/:id/book` | user | `{ tickets }` |
| `GET /api/bookings/me` | user | |
| `POST /api/bookings/:id/cancel` | booking owner | |

`startsAt` is ISO 8601 with a timezone, for example `2027-03-01T19:00:00+05:30`.

## Design

```
backend/src
  app.ts          composition root (dependencies are injected here)
  auth/ users/ events/ bookings/
                  routes (HTTP) -> service (business rules) -> repository (SQL)
  http/           authentication, validation and error handling
frontend/src
  pages/ components/    screens and UI
  api.ts session.tsx    API client and login state
```

Decisions worth knowing:

- **Money** is stored as integer paise, so totals have no floating point drift.
- **Booking and cancellation** run in a database transaction.
- **Event codes** are trimmed, upper-cased and unique among events that exist.
- **Deleting an event** is a soft delete, so booking history survives. Bookings
  for an event that has not started are marked cancelled. The code can be reused.
- **Seats on edit:** the API allows updating `seatsAvailable`, but the edit form
  does not send it, to avoid overwriting bookings made while the form was open.
- **Admins** cannot be created through registration.
- **Date-only search values** cover the whole day in UTC. The web app sends the
  viewer's local day boundaries instead.

Known limits: no pagination, no login rate limiting, and the token is kept in
`localStorage`.

## Screenshots

| Login | Upcoming events |
| --- | --- |
| ![Login](docs/screenshots/1-login.png) | ![Events](docs/screenshots/2-events.png) |
| **Booking** | **My Bookings** |
| ![Booking](docs/screenshots/3-booking.png) | ![My Bookings](docs/screenshots/4-my-bookings.png) |
| **Admin** | **Mobile** |
| ![Admin](docs/screenshots/5-admin.png) | <img src="docs/screenshots/6-mobile.png" width="260" alt="Mobile view"> |

## My AI Usage

### Tools

- Claude (Anthropic), model `claude-sonnet-5-5`, in an agentic session that could
  write files and run commands.

### How it was used

I gave the assistant the assessment PDF and asked it to build the application with
all the features. In that session the AI:

- chose the stack, architecture, data model and visual design;
- wrote the tests, the backend and frontend code, and this README;
- ran the tests, made the commits (each with a co-author trailer) and captured the
  screenshots.

Tests were committed failing before the matching implementation. The AI wrote both,
within a single short session, which the commit timestamps reflect.

### My review and reflection

> I reviewed the application requirements, project structure, API endpoints, database operations, and test cases.
>
> I tested the registration, login, event search, ticket booking, booking cancellation, and admin workflows locally. I also reviewed how the application handles seat availability, authentication, and booking transactions.
>
> Using Claude helped accelerate the initial implementation and documentation. However, I recognize that AI-generated code requires careful review and independent testing. If I were to develop this project again, I would work incrementally, review each implementation step, and maintain a clearer development and testing process.

The chat history is in [prompts/](prompts/).
