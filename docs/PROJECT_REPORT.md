# JobTrack – Project Report

## 1. Introduction
JobTrack is a web application for managing job applications. It was developed as the technical assessment for the Software Developer Intern position at Frigga Cloud Labs, using the MERN stack (MongoDB, Express.js, React.js, Node.js). It lets a user register, record every job they apply for, follow each application's status, schedule interviews and view them on a calendar.

## 2. Problem statement
Students and job seekers usually apply to many companies at the same time. Details end up in spreadsheets, notes and email, so it is easy to lose track of where an application stands, forget an interview, or not remember what was submitted. There is no single, simple place that shows the whole job search at a glance.

## 3. Objectives
- Provide a secure, personal account for each user.
- Let users create, view, update and delete job applications with the details that matter.
- Show progress clearly (status per application, a dashboard summary, upcoming interviews).
- Make applications easy to find (search, filter, sort) and easy to see in time (calendar).
- Deliver a clean, responsive interface with light and dark themes.
- Follow professional practices: structured code, validation, central error handling, testing and documentation.

## 4. Proposed solution
A single-page React application talks to a REST API built with Express. The API stores users and applications in MongoDB through Mongoose. Authentication uses JSON Web Tokens; every application belongs to exactly one user and every query is restricted to the logged-in user's id.

## 5. Technology stack

| Technology | Role | Why it was chosen |
|---|---|---|
| React 19 + Vite | Frontend | Component model fits reusable UI; Vite gives a fast dev server and build |
| React Router | Navigation | Client-side routes and protected-route pattern |
| Plain CSS with variables | Styling | No extra dependency; the variables make light/dark themes a small change |
| Lucide React | Icons | Consistent icon set, requested in the brief |
| Node.js + Express | Backend | Simple, widely used REST framework |
| MongoDB + Mongoose | Database | Document model matches application records; Mongoose adds schemas and validation |
| bcryptjs | Password hashing | Implements the bcrypt algorithm in pure JavaScript, so it installs without native build tools on Windows |
| jsonwebtoken | Sessions | Stateless, signed tokens |
| helmet, cors | Security | Safe default HTTP headers; only the React app's origin may call the API |
| Node test runner, ESLint | Quality | Built into Node / standard linter, no heavy test framework needed |

JavaScript (not TypeScript) is used throughout, by project decision.

## 6. Architecture

**Backend layers.** `routes` map URLs to `controllers`; `middleware` runs first (JWT check in `auth.js`, input validation in `validate.js`); `models` define the data; `errorHandler.js` formats every error. `config` holds environment loading and the database connection, `utils` holds shared helpers and validators, `services` holds token creation.

**Frontend layers.** `services/api.js` is the only place that calls `fetch`, adding the token and handling errors. Feature services (`authService`, `applicationService`, `profileService`) wrap endpoints. `context` providers hold the logged-in user, the theme and notifications. `pages` are screens; `components` are reusable pieces (buttons, form fields, dialogs, cards, empty/loading/error states); `layouts` provide the sidebar/header frame.

**Request flow (example: create an application).**
1. The form validates the input in the browser.
2. `applicationService.createApplication` calls `POST /api/applications` with the token.
3. `protect` verifies the token and loads the user.
4. `validate(validateApplication)` checks the body; invalid data stops here with a 400.
5. The controller copies only allowed fields, adds `user: req.user._id`, and saves through Mongoose.
6. The response goes back; the page shows a success notification and opens the details page.

## 7. Modules

| Module | What it does | Main files |
|---|---|---|
| Authentication | Register, login, logout, protected routes | `authController.js`, `auth.js`, `AuthContext.jsx`, `ProtectedRoute.jsx` |
| Applications | CRUD, search, filter, sort, delete confirmation | `applicationController.js`, `ApplicationsPage.jsx`, `ApplicationFormPage.jsx`, `ApplicationDetailsPage.jsx` |
| Dashboard | Totals, status cards, recent applications, upcoming interviews, quick actions | `DashboardPage.jsx` |
| Calendar | Monthly grid of application and interview dates | `CalendarPage.jsx` |
| Profile | Edit name/email, change password | `profileController.js`, `ProfilePage.jsx` |
| Theme | Light/dark mode, saved in the browser | `ThemeContext.jsx`, `base.css` |
| Notifications | Success/error toasts | `ToastContext.jsx`, `Toast.jsx` |

## 8. Database design

**users**

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `name` | String | 2–60 characters |
| `email` | String | unique, stored lowercase |
| `password` | String | bcrypt hash; excluded from queries by default |
| `createdAt`, `updatedAt` | Date | automatic |

**applications**

| Field | Type | Notes |
|---|---|---|
| `_id` | ObjectId | |
| `user` | ObjectId → users | indexed; owner of the record |
| `companyName`, `jobTitle` | String | required |
| `jobDescription`, `notes` | String | optional |
| `companyWebsite`, `applicationUrl` | String | optional, http(s) URLs |
| `location` | String | optional |
| `employmentType` | String | Full-time, Part-time, Internship, Contract, Freelance, or empty |
| `appliedDate` | Date | required |
| `status` | String | Applied (default), Interview, Offered, Rejected |
| `interviewDate` | Date or null | optional |
| `createdAt`, `updatedAt` | Date | automatic |

Relationship: one user has many applications (`applications.user` → `users._id`).

## 9. Implementation highlights
- **Validation twice.** The browser validates for instant feedback (`client/src/utils/validators.js`); the server validates again (`server/src/utils/validators.js`) and the Mongoose schemas add a third layer, so invalid data cannot reach the database.
- **Central error handling.** Controllers throw `AppError` (message + status code); `asyncHandler` forwards errors from async code; one handler converts them (and Mongoose/JWT/JSON errors) to a consistent JSON response.
- **Dates.** Dates are date-only and are stored as UTC midnight; the interface reads and shows them in UTC so a date never shifts by a day in any time zone.
- **Search safety.** Search text is escaped before it is used in a regular expression, so characters like `.*` are treated as plain text.
- **Expired sessions.** If the server answers 401 on a normal request, the frontend clears the session and shows the login page.
- **Theming.** Colours are CSS variables; dark mode replaces the variable values. A tiny script in `index.html` applies the saved theme before the page paints, avoiding a flash.

## 10. Security
- Passwords hashed with bcrypt (cost factor 10) before saving; plain passwords are never stored or returned.
- JWT signed with a secret from the environment; the server refuses to start if `JWT_SECRET` is missing or shorter than 16 characters.
- Every private route uses the `protect` middleware.
- **Data isolation:** every application query filters by the logged-in user's id; other users' records return 404. Request bodies cannot set the owner (only whitelisted fields are copied).
- Login gives the same error for unknown email and wrong password.
- `helmet` HTTP headers, CORS restricted to `CLIENT_URL`, JSON body limit of 100 KB.
- `.env` files are excluded from Git; only `.env.example` files with placeholder values are committed.
- Links to external websites open with `rel="noopener noreferrer"`; React escapes displayed text.
- Known trade-offs are listed in the README (token in `localStorage`, no rate limiting, no server-side logout).

## 11. Testing
42 automated API tests and 71 scripted browser checks were run; results, the environment they ran in, and what still needs manual verification are in [TESTING_REPORT.md](TESTING_REPORT.md).

## 12. Conclusion
JobTrack meets the assessment's functional requirements: secure authentication, full CRUD for job applications with search, filtering and sorting, a dashboard, a calendar, a profile page, light and dark themes, responsive layouts, validation and error handling, tests and documentation. Possible future improvements are pagination, password reset by email, rate limiting, server-side token revocation, case-insensitive company sorting, and frontend unit tests.
