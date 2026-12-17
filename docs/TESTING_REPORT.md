# JobTrack – Testing Report

## 1. Summary

| Check | Result |
|---|---|
| Backend API tests (`npm test` in `server/`) | **42 of 42 passed** |
| Browser end-to-end checks (scripted Chromium against the real frontend + backend + database) | **71 of 71 passed** (after correcting 3 mistakes in the test script itself – see section 5) |
| Frontend ESLint (`npm run lint`) | passed, no warnings |
| Frontend production build (`npm run build`) | passed |
| Backend syntax check / startup | passed; with MongoDB unavailable the server exits with a clear error (verified) |

## 2. Test environment (important)

These results were produced on **16 December 2026** in a Linux sandbox, **not** on the author's Windows PC:

- Node.js 22, headless **Chromium** driven by Playwright.
- **Database: FerretDB 1.24.0 with an SQLite backend** – a MongoDB-compatible server that speaks the MongoDB wire protocol. It was used because MongoDB Community Server could not be installed in the sandbox. Mongoose, the models and every query ran unchanged, but **this is not MongoDB itself**. Behaviour on real MongoDB is expected to be the same for the features used here, but it has **not** been verified by me.
- Test data: user-created sample records (the screenshots in `screenshots/` come from this run).

See section 6 for what must still be verified on a Windows machine with real MongoDB.

## 3. Backend API tests – 42 passed

File: `server/tests/api.test.js` (Node.js built-in test runner, real HTTP requests against the Express app, real database `jobtrack_test`). Run with `cd server && npm test`.


**Health and unknown routes** (3)

- ✔ GET /api/health reports database connected
- ✔ unknown route returns JSON 404
- ✔ malformed JSON returns 400

**Authentication** (9)

- ✔ registers a user (201) and returns token + public user only
- ✔ stores the password hashed (bcrypt), never as plain text
- ✔ rejects a duplicate email (409), case-insensitive
- ✔ rejects invalid registration data (400) with field errors
- ✔ rejects a password without a number
- ✔ registers a second user
- ✔ logs in with correct credentials
- ✔ rejects a wrong password (401)
- ✔ gives the same error for an unknown email (no user enumeration)

**Protected routes** (2)

- ✔ rejects requests without a token (401)
- ✔ rejects an invalid token (401)

**Application CRUD** (8)

- ✔ creates an application (201)
- ✔ rejects invalid data (400) and saves nothing
- ✔ ignores a forged 'user' field in the body (mass assignment)
- ✔ reads one application
- ✔ returns 400 for a malformed id and 404 for an unknown id
- ✔ updates an application, including interview date
- ✔ clears the interview date when sent empty
- ✔ persists changes in the database

**Search, filter and sort** (9)

- ✔ lists only the user's applications
- ✔ searches by company, title and location (case-insensitive)
- ✔ treats regex characters in search as plain text
- ✔ filters by status
- ✔ rejects an invalid status filter (400)
- ✔ sorts by applied date (default newest first, and ascending)
- ✔ sorts by company name
- ✔ rejects an invalid sort field (400)
- ✔ combines search + status filter

**User data isolation** (4)

- ✔ user B sees none of user A's applications
- ✔ user B cannot read user A's application (404)
- ✔ user B cannot update user A's application (404) and data is unchanged
- ✔ user B cannot delete user A's application (404) and it still exists

**Delete** (1)

- ✔ deletes an application and it is gone from the database

**Profile** (6)

- ✔ returns the profile without password
- ✔ updates name and email, and persists them
- ✔ rejects an email used by another account (409)
- ✔ rejects invalid profile data (400)
- ✔ rejects a password change with the wrong current password (400)
- ✔ changes the password; new one logs in, old one does not


## 4. Browser end-to-end checks – 71 passed

Script driving Chromium through the real application (frontend on port 5173, backend on port 5000, database `jobtrack_e2e`), starting from an empty database. Every check below passed:

- ✔ Backend running and MongoDB connected (/api/health)
- ✔ All protected pages redirect to /login when logged out
- ✔ Register: empty form shows 3 field errors (name, email, password)
- ✔ Register: new account created and dashboard opens
- ✔ Dashboard (new user): empty states shown, total 0
- ✔ Register: duplicate email shows server error
- ✔ Logout: returns to login and clears stored token
- ✔ Login: wrong password shows 'Invalid email or password'
- ✔ Login: valid credentials open the dashboard
- ✔ Applications list: empty state for new user
- ✔ Form: empty required fields show errors (company, title, date)
- ✔ Form: invalid website URL rejected client-side
- ✔ Create: application saved, toast shown, details page opens
- ✔ Details: all fields displayed
- ✔ Create: four applications created
- ✔ Dashboard: total 4 and each status 1
- ✔ Dashboard: recent applications newest first
- ✔ Dashboard: upcoming interviews shows only today/future (Globex)
- ✔ Dashboard: recent item links to its details page
- ✔ List: shows 4 applications
- ✔ Search: 'glob' finds Globex only
- ✔ Search: matches location (Pune -> Initech)
- ✔ Search: no results shows 'No matching applications' empty state
- ✔ Clear filters restores the full list
- ✔ Filter: status Interview -> Globex
- ✔ Sort: Company A-Z
- ✔ Sort: oldest applied first (QA Engineer)
- ✔ Edit: form is pre-filled from the database
- ✔ Edit: changes saved and still there after reload (database persistence)
- ✔ Delete: confirmation dialog appears
- ✔ Delete: Cancel keeps the application
- ✔ Delete: confirmed deletion removes it from the list
- ✔ Delete: still gone after reload (removed from database)
- ✔ Calendar: shows current month
- ✔ Calendar: application and interview events appear from real data
- ✔ Calendar: interview chip styled as interview
- ✔ Calendar: selecting a day lists its events
- ✔ Calendar: 'View details' opens the application
- ✔ Calendar: Next month navigation
- ✔ Calendar: Previous month navigation
- ✔ Calendar: Today button returns to current month
- ✔ Profile: loads current details
- ✔ Profile: empty name rejected
- ✔ Profile: name update shown in header immediately
- ✔ Profile: update persisted after reload
- ✔ Profile: wrong current password rejected
- ✔ Profile: password changed
- ✔ Theme: starts light
- ✔ Theme: toggle switches to dark
- ✔ Theme: dark background applied
- ✔ Theme: preference persists after reload
- ✔ Theme: dark mode stays on across all pages
- ✔ Dialog: Escape key closes the confirmation dialog
- ✔ Theme: toggle back to light
- ✔ Login: old password no longer works
- ✔ Login: new password works; data still there
- ✔ Security: forged token is rejected and user is sent to login
- ✔ Isolation: second user's dashboard shows 0 applications
- ✔ Isolation: second user's list is empty
- ✔ Isolation: opening another user's application URL shows 'not found'
- ✔ Isolation: cannot open another user's edit page
- ✔ Isolation: second user's calendar has no events
- ✔ Responsive 390px: dashboard has no horizontal scrolling
- ✔ Responsive 390px: applications has no horizontal scrolling
- ✔ Responsive 390px: add-application has no horizontal scrolling
- ✔ Responsive 390px: calendar has no horizontal scrolling
- ✔ Responsive 390px: profile has no horizontal scrolling
- ✔ Responsive: mobile menu opens
- ✔ Theme: toggle works on the login page
- ✔ No JavaScript runtime errors during the desktop session
- ✔ Database (direct query): 2 users, 3 applications, passwords bcrypt-hashed, all applications owned by one user


## 5. Bugs and problems found, and fixes

**Application / project issues found and fixed during development**

| # | Problem | How it was found | Fix |
|---|---|---|---|
| 1 | The shared `Button` component spread extra props after setting `disabled`, so a caller's props could override the loading/disabled state | Code review while writing the Phase 2 components | `disabled` is now taken out of the props and combined with `loading` |
| 2 | ESLint reported false "unused variable" errors for components used only in JSX (e.g. `icon: Icon`) | `npm run lint` | Lint rule configured to ignore capitalised names (the same setting Vite's own JavaScript template uses) |
| 3 | With the server stopped, login showed "Request failed (500)" (the Vite dev proxy answers 500) | Browser test with the server down | `api.js` now shows "The server is not responding. Please try again later." for 5xx errors without a JSON body |
| 4 | `npm test` failed on Node 22 because the script passed a directory (`node --test tests/`) | First test run | Script changed to `node --test tests/api.test.js` |
| 5 | The calendar page used the `||=` operator, which the configured ESLint language level could not parse | `npm run lint` | Replaced by an explicit `if` statement |

**Mistakes in my test script (not application bugs), corrected before the final 71/71 run**

| Check | Mistake | Correction |
|---|---|---|
| Register with empty form | Expected 4 errors; the confirm-password field only has to equal the password, so an empty pair is valid and 3 errors are correct | Expectation changed to 3 |
| Search "pune" | The list already contained 1 row (from the previous search), so the wait finished before new results arrived | Wait for the expected row instead |
| Calendar day click | The click landed on an event link in the middle of the cell, which correctly opened the details page | Click the day number instead |

## 6. Not yet verified – manual verification required

These were **not** tested by me and should be checked on your own machine before submission:

1. **Real MongoDB on Windows.** Start MongoDB Community Server, run `npm run dev` in `server/` and confirm "MongoDB connected: jobtrack". Then run `npm test` in `server/` (uses the separate `jobtrack_test` database) and confirm all 42 tests pass.
2. **Full manual walkthrough in your own browser** (Chrome and/or Edge): register, log in, add applications, edit, delete, search/filter/sort, calendar navigation, profile edit, password change, theme toggle, logout.
3. **Real devices / other browsers:** only Chromium at 1280 px and 390 px widths was tested. Check a real phone or browser device mode, and Firefox/Safari if relevant.
4. **Tablet widths** (about 700–1000 px) were not tested by script.
5. **Accessibility** beyond basic labels and keyboard-closable dialogs was not audited.
6. **Performance with large data** (hundreds of applications) was not tested; there is no pagination.
7. **MongoDB Compass check:** confirm that `jobtrack.users` stores a bcrypt hash (starts with `$2`) and `jobtrack.applications` documents carry your `user` id.

## 7. Known limitations

- No pagination on the applications list.
- Company-name sorting is case-sensitive.
- Logout is client-side only; tokens remain valid until they expire (7 days by default).
- JWT is stored in `localStorage`.
- No rate limiting, password reset or email verification.
- Dates have no time of day.
- Calendar grid shows at most 2 events per day (the rest are listed when the day is selected).
- No frontend unit tests; the frontend is covered by lint, build and the scripted browser checks above.
- Test results come from a MongoDB-compatible server, not MongoDB itself (section 2).

## 8. How to repeat the tests

```bash
# Backend (needs MongoDB running locally)
cd server
npm test

# Frontend
cd client
npm run lint
npm run build
```
The browser end-to-end script used for section 4 is not included in the repository; the same scenarios can be followed manually using the list in section 4.
