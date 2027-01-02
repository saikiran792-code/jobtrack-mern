# JobTrack API

Express 5 and MongoDB API for account-based job tracking. Node.js 20 or later and a reachable MongoDB instance are required.

## Run locally

```sh
cp .env.example .env
npm install
npm run dev
```

Set `MONGO_URI` to your MongoDB connection string. Set `FRONTEND_URL` to the deployed Vercel origin (for example, `https://your-app.vercel.app`); localhost Vite origins are allowed for development. The API listens on `PORT` (default `5000`). Registration creates a usable account and session immediately. No email provider is required.

Authenticated users can change their password from the Change password item in the sidebar. The current password is required; changing the password revokes the user's other sessions and keeps the current session active.

Email-based password recovery is not available. A signed-in user can change their password from the Change password item in the sidebar; the current password is required.

## Resumes

Signed-in users can upload, view, replace, and delete one PDF resume from My resume. The API stores its bytes in MongoDB and scopes every resume request to the authenticated user. Files must be valid PDFs no larger than 2 MB; no disk or external storage service is used.

## Recommended actions

The client builds the notification list from the signed-in user's applications. It highlights due follow-ups and active applications with no update for seven days. No email or outside notification service is used.

## Authentication

Create an account with `POST /api/auth/register`, or sign in with `POST /api/auth/login`. Both return a random bearer token with a 30-day expiry. Send it as `Authorization: Bearer <token>`. Tokens are stored only as SHA-256 hashes in MongoDB. `POST /api/auth/logout` revokes the current token; `GET /api/auth/me` returns the current account.

Authentication attempts are limited to 10 per IP per 15-minute window in each server process. For a multi-instance deployment, replace the in-memory limiter with a shared store and configure trusted proxy handling for the hosting platform.

## Jobs

All `/api/jobs` routes require authentication. Every database operation scopes jobs to the authenticated account.

| Method and path | Purpose |
| --- | --- |
| `GET /api/jobs` | List jobs; supports `status`, `search`, `page`, `limit` (maximum 100), `sort`, and `order` |
| `POST /api/jobs` | Create a job |
| `GET /api/jobs/:id` | Read one owned job |
| `PATCH /api/jobs/:id` | Update supplied fields |
| `DELETE /api/jobs/:id` | Delete one owned job |

Job statuses: `saved`, `applied`, `interview`, `offer`, `rejected`, `withdrawn`. Employment types: `full-time`, `part-time`, `contract`, `internship`, `temporary`, `other`. Required create fields are `company` and `position`. Optional fields are `status`, `location`, `employmentType`, `source`, `url`, `salaryMin`, `salaryMax`, `currency` (three-letter code), `notes`, `appliedAt`, and `followUpAt`.

Example:

```http
POST /api/jobs
Authorization: Bearer <token>
Content-Type: application/json

{
  "company": "Acme",
  "position": "Software Engineer",
  "status": "applied",
  "location": "Remote",
  "appliedAt": "2026-12-31T00:00:00.000Z"
}
```

## Checks

Run `npm test` for the Node test suite. Tests cover health status, validation, and unauthenticated access. Database-backed registration, login, and job CRUD tests need a dedicated MongoDB test database and are not currently included.
