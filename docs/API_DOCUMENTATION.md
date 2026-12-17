# JobTrack – API Documentation

Base URL (local development): `http://localhost:5000/api`

All requests and responses use JSON (`Content-Type: application/json`). IDs in the examples are illustrative.

## Response format

Success:
```json
{ "success": true, "data": { } }
```

Error:
```json
{ "success": false, "message": "Human-readable message", "errors": { "field": "Field-specific message" } }
```
`errors` is only present for validation problems (HTTP 400).

## Authentication

Register or log in to receive a JWT. Send it on every protected request:

```
Authorization: Bearer <token>
```

Tokens are signed with `JWT_SECRET` and expire after `JWT_EXPIRES_IN` (default 7 days). Passwords are hashed with bcrypt and are never returned by any endpoint.

## Status codes used

| Code | Meaning |
|---|---|
| 200 | OK |
| 201 | Created |
| 400 | Validation error, malformed JSON or malformed id |
| 401 | Missing/invalid/expired token, or wrong login credentials |
| 404 | Resource or route not found (also returned for another user's application) |
| 409 | Conflict (email already registered / used by another account) |
| 413 | Request body larger than 100 KB |
| 500 | Unexpected server error (message is generic; details are logged on the server only) |

---

## Health

### `GET /api/health`
No authentication.

```json
{ "success": true, "status": "ok", "database": "connected" }
```

---

## Auth

### `POST /api/auth/register`
Create an account and log in.

| Field | Rules |
|---|---|
| `name` | required, 2–60 characters |
| `email` | required, valid email, unique (case-insensitive) |
| `password` | required, 8–72 characters, at least one letter and one number |

Request:
```json
{ "name": "Asha Rao", "email": "asha@example.com", "password": "Password1" }
```
Response `201`:
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIs...",
    "user": { "id": "64f1c2a9e4b0a1b2c3d4e5f6", "name": "Asha Rao", "email": "asha@example.com" }
  }
}
```
Errors: `400` (validation), `409` (email exists).

Validation error example (`400`):
```json
{
  "success": false,
  "message": "Please correct the highlighted fields",
  "errors": {
    "name": "Name must be at least 2 characters",
    "email": "Enter a valid email address",
    "password": "Password must be at least 8 characters"
  }
}
```

### `POST /api/auth/login`
Request:
```json
{ "email": "asha@example.com", "password": "Password1" }
```
Response `200`: same shape as register.

Wrong email or password (`401`) – the same message is used for both, so an attacker cannot learn which emails exist:
```json
{ "success": false, "message": "Invalid email or password" }
```

---

## Profile  *(authentication required)*

### `GET /api/profile`
```json
{ "success": true, "data": { "user": { "id": "64f1c2a9e4b0a1b2c3d4e5f6", "name": "Asha Rao", "email": "asha@example.com" } } }
```

### `PUT /api/profile`
Update name and email (same rules as registration).
```json
{ "name": "Asha R.", "email": "asha@example.com" }
```
Response `200`: `{ "success": true, "data": { "user": { ... } } }`. Errors: `400`, `409` (email used by another account).

### `PUT /api/profile/password`
```json
{ "currentPassword": "Password1", "newPassword": "NewPass123" }
```
Response `200`:
```json
{ "success": true, "message": "Password updated" }
```
Errors: `400` (wrong current password, or new password too weak).

---

## Applications  *(authentication required)*

An application belongs to the user who created it. Requests for another user's application return `404`.

### Application object

| Field | Type | Notes |
|---|---|---|
| `_id` | string | generated |
| `user` | string | owner's id (set by the server) |
| `companyName` | string | required, max 100 |
| `jobTitle` | string | required, max 100 |
| `jobDescription` | string | optional, max 5000 |
| `companyWebsite` | string | optional, must start with http:// or https:// |
| `applicationUrl` | string | optional, must start with http:// or https:// |
| `location` | string | optional, max 100 |
| `employmentType` | string | optional: `Full-time`, `Part-time`, `Internship`, `Contract`, `Freelance` |
| `appliedDate` | date | required (`YYYY-MM-DD`) |
| `status` | string | required: `Applied`, `Interview`, `Offered`, `Rejected` |
| `interviewDate` | date \| null | optional; empty value clears it |
| `notes` | string | optional, max 2000 |
| `createdAt`, `updatedAt` | date | generated |

### `GET /api/applications`
List the current user's applications.

| Query parameter | Values | Default |
|---|---|---|
| `search` | text matched (case-insensitive) against company name, job title and location | – |
| `status` | `Applied` \| `Interview` \| `Offered` \| `Rejected` | all |
| `sort` | `appliedDate` \| `interviewDate` \| `companyName` \| `createdAt` | `appliedDate` |
| `order` | `asc` \| `desc` | `desc` |

Example: `GET /api/applications?status=Interview&sort=appliedDate&order=desc`

Response `200`:
```json
{ "success": true, "count": 1, "data": [ { "_id": "...", "companyName": "Acme Corp", "...": "..." } ] }
```
Errors: `400` for an invalid `status`, `sort` or `order`.

### `POST /api/applications`
Request:
```json
{
  "companyName": "Acme Corp",
  "jobTitle": "Frontend Intern",
  "jobDescription": "Build React UIs",
  "companyWebsite": "https://acme.example.com",
  "applicationUrl": "https://acme.example.com/jobs/1",
  "location": "Hyderabad",
  "employmentType": "Internship",
  "appliedDate": "2027-01-10",
  "status": "Interview",
  "interviewDate": "2027-01-20",
  "notes": "Referred by a friend"
}
```
Response `201`:
```json
{
  "success": true,
  "data": {
    "user": "64f1c2a9e4b0a1b2c3d4e5f6",
    "companyName": "Acme Corp",
    "jobTitle": "Frontend Intern",
    "jobDescription": "Build React UIs",
    "companyWebsite": "https://acme.example.com",
    "applicationUrl": "https://acme.example.com/jobs/1",
    "location": "Hyderabad",
    "employmentType": "Internship",
    "appliedDate": "2027-01-10T00:00:00.000Z",
    "status": "Interview",
    "interviewDate": "2027-01-20T00:00:00.000Z",
    "notes": "Referred by a friend",
    "_id": "64f1c2b0e4b0a1b2c3d4e5f7",
    "createdAt": "2026-12-16T23:43:12.114Z",
    "updatedAt": "2026-12-16T23:43:12.114Z"
  }
}
```
Only the fields listed above are accepted; any other field in the body (for example `user`) is ignored. Invalid data returns `400` with an `errors` object and nothing is saved.

### `GET /api/applications/:id`
Response `200`: `{ "success": true, "data": { ...application } }`.
Errors: `400` (malformed id), `404` (not found or belongs to another user):
```json
{ "success": false, "message": "Application not found" }
```

### `PUT /api/applications/:id`
Send the full application (same body and rules as create). Response `200` with the updated application. Errors: `400`, `404`.

### `DELETE /api/applications/:id`
Response `200`:
```json
{ "success": true, "message": "Application deleted" }
```
Errors: `400`, `404`.

---

## Error handling

- Every error passes through one central handler, so responses always have `success: false` and a `message`.
- Missing token: `401 { "message": "Please log in to continue" }`. Invalid or expired token: `401 { "message": "Your session is invalid or has expired. Please log in again" }`.
- Unknown route: `404 { "message": "Route not found: GET /api/nothing" }`.
- Malformed JSON body: `400 { "message": "Request body is not valid JSON" }`.
- Database validation and duplicate-key errors are converted to `400` and `409`.
- `500` errors never reveal internal details to the client.
