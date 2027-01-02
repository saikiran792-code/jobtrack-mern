# JobTrack architecture (beginner guide)

## What MERN means

MERN is MongoDB, Express, React, and Node.js. JobTrack uses MongoDB Atlas for data, Express and Node.js for its API, and React with Vite for its website.

## What the folders do

- `client/` contains the React website. `src/pages/` contains screens, `src/components/` contains reusable pieces, `src/context/` holds signed-in user state, and `src/services/` sends API requests.
- `server/` contains the Express API. `src/routes/` maps URLs to actions, `src/controllers/` handles those actions, `src/models/` describes MongoDB documents, `src/validators/` checks request fields, and `src/services/` contains password and session helpers.
- Resume PDF data is stored in a MongoDB document associated with its owner; it is not written to the server filesystem.
- `screenshots/` contains project screenshots.

## How a request travels

1. A person submits a form or clicks an action in the browser. React calls a function in `client/src/services/`.
2. Axios sends the request to the API address in `VITE_API_URL` (the local default is `http://localhost:5000`).
3. Express receives it. CORS checks the browser origin against `FRONTEND_URL`; validation checks the request fields; protected routes check the login token.
4. A controller uses a Mongoose model to read or change MongoDB data.
5. Express returns JSON, and React shows the result or an error.

## Accounts, passwords, and sessions

Registration creates the user and a signed-in session in one request. No email verification or email provider is required. Login checks the email and password only; old `emailVerified` or similar fields on existing MongoDB users do not affect login and are left untouched.

Passwords are hashed with Node's `scrypt` password-hashing function. The server returns a random bearer token and stores only its SHA-256 hash in MongoDB. The browser keeps the token in `sessionStorage` and sends it in the `Authorization: Bearer ...` header for protected requests. Logging out removes the current session. Changing a password keeps the current session and revokes the user's other sessions. Password recovery by email is not available.

## Job applications

All `/api/jobs` routes require a valid session. Each database operation scopes records to the signed-in user. The dashboard and My Applications page read these records through the same API; users can add, view, edit, and delete their own applications.

## Resume and notifications

Resume routes require a valid session and query only the current user's resume. The API accepts PDF data up to 2 MB and stores the file bytes in MongoDB. The browser can read, replace, and delete that user's file; no server disk or outside storage service is used.

The notification bell loads the signed-in user's applications through the authenticated jobs API. It suggests due follow-ups and active applications with no update for seven days. The recommendations are calculated in the browser and no email or outside notification service is involved.

After registration or login, the API response tells the client whether the welcome is for a newly registered user or a returning user. The client shows the matching greeting and a button to continue to the dashboard.

## Deployment and environment variables

- **Vercel** hosts the built React website from `client/`. Set `VITE_API_URL` to the public Render API origin. Vite embeds `VITE_` variables in the browser build, so this value must not be a secret.
- **Render** runs the Express API from `server/` with `npm start`. Render provides `PORT`; locally the server defaults to port `5000`.
- **MongoDB Atlas** hosts the database. Set `MONGO_URI` on the server to the Atlas connection string. Never put it in Vercel or in a committed file.
- Set `FRONTEND_URL` on Render to the Vercel website origin, without a page path. Multiple comma-separated origins are supported. The local Vite origins `http://localhost:5173` and `http://127.0.0.1:5173` are allowed automatically.

| Variable | Where | Purpose |
| --- | --- | --- |
| `MONGO_URI` | Render / server and local server | MongoDB connection string. Required to use the API. |
| `FRONTEND_URL` | Render / server | Allowed deployed browser origin; optional locally because Vite origins are built in. |
| `PORT` | Render / server | Express port. Render supplies it; locally it defaults to `5000`. |
| `VITE_API_URL` | Vercel / client and local client | Public base URL of the Express API; locally defaults to `http://localhost:5000`. |

The `.env.example` files contain placeholders only. Keep actual `.env` and `.env.local` files private. No email service or email environment variables are used.

## Questions an interviewer may ask

**Why does the browser call an API instead of connecting to MongoDB directly?** The server protects database credentials and checks each request before reading or changing data.

**Why are passwords hashed?** If someone can read the database, hashes make it much harder to recover the original passwords.

**How does a protected request prove who is signed in?** It sends a bearer token. The server checks its hash against an unexpired session in MongoDB.

**What does CORS do here?** It lets browsers call the API from approved website origins, including the configured Vercel origin.
