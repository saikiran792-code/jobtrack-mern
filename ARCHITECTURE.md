# JobTrack architecture (beginner guide)

## What MERN means

MERN is a common set of four technologies: **MongoDB** stores data, **Express** handles web requests, **React** builds the screens, and **Node.js** runs the server-side JavaScript. JobTrack uses all four.

## What the folders do

- `client/` is the React website. `src/pages/` contains screens, `src/components/` contains reusable screen pieces, `src/context/` keeps the signed-in user state, and `src/services/` sends API requests.
- `server/` is the Node.js and Express API. `src/routes/` maps URLs to actions, `src/controllers/` performs those actions, `src/models/` describes MongoDB documents, `src/validators/` checks incoming data, `src/middleware/` runs shared checks, and `src/services/` contains reusable work such as email and password hashing.
- `screenshots/` holds project screenshots. `ARCHITECTURE.md` explains how the pieces fit together.

## How a request travels

1. A person clicks or submits a form in the browser. React calls a function in `client/src/services/`.
2. Axios sends an HTTP request to the address in `VITE_API_URL`.
3. Express receives the request. CORS checks that the browser's website address is allowed by `FRONTEND_URL`; validation checks the request fields; protected routes also check the login token.
4. A controller does the requested work. It uses a Mongoose model to read or change MongoDB Atlas data when needed.
5. Express sends a JSON response to the browser. React shows the result or a clear error message.

## Login and tokens

When someone registers, the server hashes their password with Node's `scrypt` password-hashing function. It never stores the original password. A new account starts unverified. After the email code is accepted, the server makes a random bearer token and stores only its SHA-256 hash in MongoDB. The browser keeps the token in `sessionStorage` and sends it in the `Authorization: Bearer ...` header on protected requests. The API finds the matching token hash and checks that it has not expired. Logging out removes that session. Changing a password keeps the current session but revokes the user's other sessions; a password reset revokes all sessions.

Older users whose `emailVerified` field is missing can still log in. The schema treats a missing value as the old verified-account behavior, while new registrations explicitly save `false`.

## Email verification and password reset

For registration, the API makes a random six-digit code, hashes it, and stores the hash with a 10-minute expiry. It sends the code using Brevo's HTTPS API (not SMTP). The user enters the code in JobTrack. The API hashes-checks the submitted code, allows at most five incorrect attempts, and marks the account verified when it matches. Resending is limited by a one-minute cooldown and three resends per ten-minute window.

For a forgotten password, the user enters an email address. The API always shows the same response so a stranger cannot learn whether that address has an account. When an account exists, it sends a hashed six-digit reset code that expires after 15 minutes. Reset requests are limited to three per account per hour with a one-minute cooldown, and there are at most five incorrect code attempts. A valid code lets the user choose a new hashed password.

## Deployment

- **Vercel** hosts the built React website from `client/`. Add the client variable listed below in Vercel, then redeploy after changing it. Vite embeds `VITE_` variables into the browser build, so these values must never be secrets.
- **Render** runs the Express API from `server/` with `npm start`. Add the server variables listed below in the Render service settings. Render provides `PORT` to the running service; locally the server uses 5000 when it is not set.
- **MongoDB Atlas** hosts the database. `MONGO_URI` tells the Render server how to connect. In Atlas, allow the Render service to connect and use a database user with only the permissions the app needs.
- Set `FRONTEND_URL` in Render to the Vercel website origin (the `https://...vercel.app` address, without a page path). Local Vite addresses are also allowed by the API.
- Brevo sends account messages over HTTPS. `EMAIL_FROM` must be a sender address verified in the Brevo account for `BREVO_API_KEY`.

## Environment variables

Do not put real credentials in this document, source code, or `.env.example` files. Keep local `.env` and `.env.local` files private.

| Variable | Where | Purpose |
| --- | --- | --- |
| `PORT` | Render / server | Port for Express to listen on; Render normally supplies it. |
| `MONGO_URI` | Render / server | MongoDB Atlas connection string for JobTrack data. |
| `FRONTEND_URL` | Render / server | Allowed Vercel website origin for browser requests; multiple comma-separated origins are supported. |
| `BREVO_API_KEY` | Render / server | Secret API key used by the server to ask Brevo to send email. |
| `EMAIL_FROM` | Render / server | Verified sender email address used for JobTrack messages. |
| `NODE_ENV` | Optional server setting | Runtime mode; `test` disables request logging in the API. |
| `VITE_API_URL` | Vercel / client and local client | Public base address of the Express API, such as the Render service URL. |

The server's `server/.env.example` and client's `client/.env.example` contain placeholders only. Never add `BREVO_API_KEY` or `MONGO_URI` to Vercel because the browser must not receive them.

## Questions an interviewer may ask

**What does MERN stand for?** MongoDB, Express, React, and Node.js.

**Why does the browser call an API instead of connecting to MongoDB directly?** The server protects database credentials and checks each request before reading or changing data.

**Why are passwords and email codes hashed?** If someone can read the database, hashes make it much harder to recover the original secrets. The app compares a submitted value by hashing it again.

**How does a protected request prove who the user is?** It sends a bearer token. The server checks its hash against an unexpired session in MongoDB.

**Why use Brevo's HTTP API?** It sends email over HTTPS, which works on hosts that block SMTP connections.

**What does CORS do here?** It lets browsers call the API from approved website origins, including the configured Vercel origin.
