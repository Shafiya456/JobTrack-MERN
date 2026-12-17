# JobTrack – Job Application Manager

JobTrack is a full-stack **MERN** web application (MongoDB, Express.js, React, Node.js) that helps students and job seekers keep every job application in one place: track applications and their status, schedule interviews, and see everything on a calendar. It replaces scattered spreadsheets and notes with one simple, secure tool.

> Built as the technical assessment for the **Software Developer Intern** position at Frigga Cloud Labs.

## Table of contents
- [Features](#features)
- [Technologies used](#technologies-used)
- [Application architecture](#application-architecture)
- [Folder structure](#folder-structure)
- [Prerequisites](#prerequisites)
- [Setup and installation](#setup-and-installation)
- [Environment configuration](#environment-configuration)
- [MongoDB setup](#mongodb-setup)
- [Running the application](#running-the-application)
- [API overview](#api-overview)
- [Screenshots](#screenshots)
- [Testing](#testing)
- [AI development experience (Code0)](#ai-development-experience-code0)
- [Documentation](#documentation)
- [Known limitations](#known-limitations)

## Features

- **Authentication** – register, log in and log out. Passwords are hashed with bcrypt; sessions use JWT tokens; private pages and API routes are protected.
- **Dashboard** – total applications, a card for each status, recent applications, upcoming interviews, quick actions, and helpful empty states.
- **Application management (full CRUD)** – add, view, edit and delete applications with these fields: company name, job title, job description, company website, application URL, location, employment type, applied date, status, interview date and notes. A confirmation dialog appears before deleting.
- **Search, filter and sort** – search by company, title or location; filter by status; sort by applied date, company name or interview date.
- **Status tracking** – Applied, Interview, Offered, Rejected.
- **Calendar** – monthly view of application dates and interview dates with previous/next/today navigation; click a day to see its events and open an application's details.
- **Profile** – view and edit name and email, and change the password.
- **Dark and light mode** – toggle in the header (and on the login pages); the choice is remembered.
- **Responsive design** – works on desktop and mobile, with a slide-in menu on small screens.
- **Validation and error handling** – inputs are validated in the browser and again on the server; errors appear next to the fields and as notifications.
- **Data isolation** – each user can only see and change their own applications.

## Technologies used

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, JavaScript (JSX), plain CSS with design tokens, Lucide React icons |
| Backend | Node.js, Express 4, JavaScript (ES modules) |
| Database | MongoDB with Mongoose |
| Security | bcryptjs (password hashing), jsonwebtoken (JWT), helmet, CORS |
| Testing | Node.js built-in test runner (API tests); ESLint (frontend) |

## Application architecture

```
┌──────────────┐   HTTP + JSON    ┌──────────────────┐   Mongoose   ┌───────────┐
│ React (Vite) │ ───────────────▶ │ Express REST API │ ───────────▶ │  MongoDB  │
│  port 5173   │  /api/* (proxy)  │    port 5000     │              │ "jobtrack"│
└──────────────┘ ◀─────────────── └──────────────────┘ ◀─────────── └───────────┘
```

- The **React app** talks only to `/api/...`. In development Vite forwards those requests to the Express server, so no secrets or hard-coded ports live in the frontend.
- The **Express API** follows a layered structure: `routes → middleware (auth, validation) → controllers → models`. A central error handler turns every error into the same JSON shape.
- Authentication: the server returns a **JWT** on login/registration. The browser sends it as `Authorization: Bearer <token>`. The `protect` middleware verifies it and loads the user; every application query includes the user's id, which is what isolates users' data.
- On the frontend, **services** (`src/services`) contain all API calls, **context** holds the logged-in user, theme and notifications, **pages** are screens, and **components** are small reusable pieces.

## Folder structure

```
jobtrack-mern/
├── client/                      React frontend (Vite)
│   ├── public/                  favicon
│   ├── src/
│   │   ├── components/          reusable UI (Button, FormField, Sidebar, ConfirmDialog, Toast ...)
│   │   ├── context/             AuthContext, ThemeContext, ToastContext
│   │   ├── hooks/               useApplications (loads data + loading/error state)
│   │   ├── layouts/             AuthLayout (login/register), AppLayout (sidebar + header)
│   │   ├── pages/               Login, Register, Dashboard, Applications, form, details, Calendar, Profile
│   │   ├── services/            api.js (fetch wrapper) + auth / application / profile services
│   │   ├── styles/              base (tokens + dark theme), components, layout, dashboard, pages CSS
│   │   ├── utils/               validators, date helpers, constants
│   │   └── main.jsx, App.jsx    entry point and routes
│   ├── .env.example
│   └── package.json
├── server/                      Express backend
│   ├── src/
│   │   ├── config/              env.js (environment variables), db.js (MongoDB connection)
│   │   ├── controllers/         auth, profile, application logic
│   │   ├── middleware/          auth (JWT), validate, errorHandler
│   │   ├── models/              User, Application (Mongoose schemas)
│   │   ├── routes/              health, auth, profile, applications
│   │   ├── services/            tokenService (create JWT)
│   │   ├── utils/               AppError, asyncHandler, validators, constants
│   │   ├── app.js               Express app setup
│   │   └── server.js            starts DB connection and server
│   ├── tests/api.test.js        automated API tests
│   ├── .env.example
│   └── package.json
├── docs/                        API_DOCUMENTATION, PROJECT_REPORT, TESTING_REPORT, CODE0_USAGE_REPORT
├── screenshots/                 application screenshots
├── .gitignore
├── LICENSE
└── README.md
```

## Prerequisites

- **Node.js 22 or newer** (the `helmet` security package requires it; developed and tested with Node 22) and npm
- **MongoDB Community Server** running locally (default `mongodb://127.0.0.1:27017`), or a MongoDB Atlas connection string
- A modern browser (Chrome, Edge or Firefox)

## Setup and installation

```bash
git clone https://github.com/<your-username>/jobtrack-mern.git
cd jobtrack-mern

# Backend
cd server
npm install
cp .env.example .env        # Windows (cmd): copy .env.example .env

# Frontend (in a second terminal)
cd client
npm install
```

## Environment configuration

Create `server/.env` from `server/.env.example`:

| Variable | Purpose | Example |
|---|---|---|
| `PORT` | Port of the API | `5000` |
| `MONGODB_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/jobtrack` |
| `CLIENT_URL` | Allowed browser origin (CORS) | `http://localhost:5173` |
| `JWT_SECRET` | Secret used to sign tokens – **change it**, at least 16 characters | a long random string |
| `JWT_EXPIRES_IN` | Token lifetime | `7d` |

You can generate a strong secret with:
`node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

The frontend needs no environment variables. **Never commit `.env`** – it is listed in `.gitignore`.

## MongoDB setup

1. Install MongoDB Community Server from <https://www.mongodb.com/try/download/community> (on Windows, choose "Run as a service").
2. Make sure the service is running. The database `jobtrack` and its collections (`users`, `applications`) are created automatically the first time data is saved – no manual setup is needed.
3. Optional: use MongoDB Compass and connect to `mongodb://127.0.0.1:27017` to inspect the data.

## Running the application

Open two terminals:

```bash
# Terminal 1 – API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 – frontend (http://localhost:5173)
cd client
npm run dev
```

You should see `MongoDB connected: jobtrack` in the first terminal. Open <http://localhost:5173>, create an account and start adding applications.

Other commands:

| Command | Where | What it does |
|---|---|---|
| `npm start` | `server/` | Run the API without auto-restart |
| `npm test` | `server/` | Run the automated API tests |
| `npm run lint` | `client/` | Check the frontend code style |
| `npm run build` | `client/` | Create the production build in `client/dist` |

## API overview

All routes are under `/api`. Responses are JSON: `{ "success": true, "data": ... }` or `{ "success": false, "message": "...", "errors": { field: "..." } }`.

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/health` | – | API and database status |
| POST | `/api/auth/register` | – | Create an account |
| POST | `/api/auth/login` | – | Log in, returns a token |
| GET | `/api/profile` | ✔ | Current user |
| PUT | `/api/profile` | ✔ | Update name and email |
| PUT | `/api/profile/password` | ✔ | Change password |
| GET | `/api/applications` | ✔ | List (supports `search`, `status`, `sort`, `order`) |
| POST | `/api/applications` | ✔ | Create an application |
| GET | `/api/applications/:id` | ✔ | Get one application |
| PUT | `/api/applications/:id` | ✔ | Update an application |
| DELETE | `/api/applications/:id` | ✔ | Delete an application |

Full details with request and response examples: [docs/API_DOCUMENTATION.md](docs/API_DOCUMENTATION.md).

## Screenshots

The screenshots were captured from the running application using sample data.

| | |
|---|---|
| ![Login](screenshots/login.png) **Login** | ![Dashboard](screenshots/dashboard.png) **Dashboard** |
| ![Applications](screenshots/applications-list.png) **Applications list** (search, filter, sort) | ![Details](screenshots/application-details.png) **Application details** |
| ![Calendar](screenshots/calendar.png) **Calendar** | ![Profile](screenshots/profile.png) **Profile** |
| ![Dark mode](screenshots/dashboard-dark.png) **Dark mode** | ![Delete dialog](screenshots/delete-confirmation.png) **Delete confirmation** |
| ![Mobile dashboard](screenshots/mobile-dashboard.png) **Mobile dashboard** | ![Mobile calendar](screenshots/mobile-calendar.png) **Mobile calendar** |

## Testing

**Automated API tests** (42 tests: authentication, validation, CRUD, search/filter/sort, data isolation, profile):

```bash
cd server
npm test
```

The tests use a **separate database** (`jobtrack_test` on your local MongoDB – set `TEST_MONGODB_URI` to change it) and refuse to run against a database whose name does not contain "test", so your real data is never touched.

**Frontend checks:**

```bash
cd client
npm run lint
npm run build
```

**Manual testing:** follow the scenarios in [docs/TESTING_REPORT.md](docs/TESTING_REPORT.md), which also lists exactly what has been verified, in which environment, and what still needs manual verification.

## AI development experience (Code0)

> **To be completed by the author before submission.** Frigga Cloud requires use of the Code0 VS Code extension. Describe here, in your own words, how you used Code0, and list 3–5 specific tasks. The structured template is in [docs/CODE0_USAGE_REPORT.md](docs/CODE0_USAGE_REPORT.md).

- **How I used Code0:** `[describe]`
- **Task 1:** `[task – what Code0 helped with, what I verified]`
- **Task 2:** `[task]`
- **Task 3:** `[task]`

**Other tools used (disclosure):** the initial project scaffolding and a first draft of much of the code and documentation were produced with the Claude AI assistant (Anthropic). That code was then reviewed, run and tested. Work done with Code0 is documented separately in the Code0 usage report. `[Edit this paragraph so it accurately matches what you did.]`

## Documentation

- [API documentation](docs/API_DOCUMENTATION.md)
- [Project report](docs/PROJECT_REPORT.md)
- [Testing report](docs/TESTING_REPORT.md)
- [Code0 usage report](docs/CODE0_USAGE_REPORT.md)

## Known limitations

- No pagination: the applications list loads all of a user's applications at once (fine for personal use).
- Sorting by company name is case-sensitive.
- Logout is performed in the browser (the token is deleted); the server does not keep a list of revoked tokens, so a token stays valid until it expires (7 days by default).
- The token is stored in the browser's `localStorage`, which is simple but exposed if the site had a cross-site-scripting flaw.
- No password reset, email verification or rate limiting on login attempts.
- Dates are date-only (no time of day) for applications and interviews.
- The calendar shows at most two events per day in the grid; click the day to see all of them.
- Automated tests cover the backend API. The frontend is verified by ESLint, the production build and scripted browser tests, but there are no frontend unit tests.
- Deployment is intentionally out of scope; the app runs locally.

## License

MIT – see [LICENSE](LICENSE).
