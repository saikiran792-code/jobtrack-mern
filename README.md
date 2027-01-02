# JobTrack – Job Application Tracker

A full-stack web application that helps job seekers organize, track, and manage their job applications in one place.

JobTrack provides a simple dashboard to monitor application progress, manage job details, and stay organized throughout the job search process.

## Overview

Searching for a job often involves applying to multiple companies and tracking different application statuses. JobTrack makes this process easier by providing a centralized place to manage applications and monitor progress.

## Features

- **User Authentication:** Register, log in, and securely manage your account.
- **Dashboard:** View application statistics and recent applications.
- **Application Management:** Add, view, edit, and delete job applications.
- **Search and Filters:** Find applications by company, position, and status.
- **Application Status Tracking:** Track saved, applied, interview, offer, rejected, and withdrawn applications.
- **Responsive Design:** Use the application across desktop and mobile devices.
- **Persistent Storage:** Store user accounts and job applications in MongoDB.
- **Private Resume:** Upload, view, replace, and delete a PDF resume stored in MongoDB, limited to 2 MB per account.
- **Recommended Actions:** See local reminders for follow-ups and active applications with no update for seven days.
- **Welcome Page:** Continue to a personalized welcome screen after signing in or registering.

## Tech Stack

| Area           | Technology                  |
| -------------- | --------------------------- |
| Frontend       | React, Vite                 |
| Styling        | CSS                         |
| Routing        | React Router                |
| HTTP Requests  | Axios                       |
| Icons          | Lucide React                |
| Charts         | Recharts                    |
| Backend        | Node.js, Express 5          |
| Database       | MongoDB                     |
| Authentication | Bearer token authentication |
| Testing        | Node.js test runner         |

## Project Structure

```text
JobTracker/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── context/
│   │   └── App.jsx
│   └── package.json
│
├── server/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── controllers/
│   ├── tests/
│   └── server.js
│
├── .gitignore
└── README.md
```

_Folder details may be adjusted to match the final project structure._

## Application Screenshots

Add screenshots of the actual running application here.

### Dashboard

![JobTrack Dashboard](screenshots/dashboard.png)

### Applications

![JobTrack Applications](screenshots/applications.png)

### Login

![JobTrack Login](screenshots/login.png)

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js 20 or later
- npm
- MongoDB Community Server or a MongoDB Atlas database
- Git

### 1. Clone the repository

```bash
git clone https://github.com/saikiran792-code/jobtrack-mern.git
cd jobtrack-mern
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` folder from `server/.env.example`.

Configure the required environment variables using the backend's `.env.example` as a reference.

Configure the server variables shown in `server/.env.example`:

```env
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/jobtrack?retryWrites=true&w=majority
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Use your actual local MongoDB connection string or MongoDB Atlas connection string.

### 3. Start the backend

```bash
npm run dev
```

The backend runs on:

`http://localhost:5000`

### 4. Configure the frontend

Open another terminal:

```bash
cd client
npm install
```

Create a `.env` file inside `client`:

```env
VITE_API_URL=http://localhost:5000
```

### 5. Start the frontend

```bash
npm run dev
```

Open the local URL shown by Vite, usually:

`http://localhost:5173`

## API Overview

The backend provides REST APIs for authentication and job application management.

### Authentication

| Method | Endpoint             | Description         |
| ------ | -------------------- | ------------------- |
| POST   | `/api/auth/register` | Register a new user |
| POST   | `/api/auth/login`    | Log in              |
| GET    | `/api/auth/me`       | Get current user    |
| POST   | `/api/auth/password` | Change password for the signed-in user |
| POST   | `/api/auth/logout`   | Log out             |

### Resume

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/resume` | Get the signed-in user's resume details |
| GET | `/api/resume/file` | View the signed-in user's PDF resume |
| PUT | `/api/resume` | Upload or replace a PDF resume (maximum 2 MB) |
| DELETE | `/api/resume` | Delete the signed-in user's resume |

### Job Applications

| Method | Endpoint        | Description                |
| ------ | --------------- | -------------------------- |
| GET    | `/api/jobs`     | Get job applications       |
| POST   | `/api/jobs`     | Create a job application   |
| GET    | `/api/jobs/:id` | Get a specific application |
| PATCH  | `/api/jobs/:id` | Update an application      |
| DELETE | `/api/jobs/:id` | Delete an application      |

Protected endpoints require a valid bearer token.

## Testing

Backend checks can be run using:

```bash
cd server
npm test
```

The server test suite covers health status, validation, and unauthenticated access. Full account and application flow checks need a reachable MongoDB database.

## Security

- Passwords are hashed before storage.
- Authentication tokens are stored as hashes in MongoDB.
- Job records are scoped to the authenticated user.
- Environment variables are used for sensitive configuration.
- CORS and request validation are configured in the backend.

Never commit actual `.env` files, database credentials, or authentication secrets.

## AI-Assisted Development

AI tools were used as development assistants during this project.

Document the actual activities performed:

1. **Project development:** Describe how Codex assisted with frontend implementation.
2. **Backend integration:** Describe assistance with connecting React components to Express APIs.
3. **Debugging:** Record an actual issue, the AI suggestion, and how it was verified.
4. **Code understanding:** Explain how AI helped you understand unfamiliar code.
5. **Testing:** Document test cases suggested by AI and which ones you independently executed.

For each activity, mention the AI tool, what it helped with, what you verified independently, and the outcome.

## Future Improvements

- Interview scheduling and tracking
- Follow-up reminders
- More detailed application analytics
- Exporting application records

## Author

**Sai Kiran Machukuri**

- GitHub: [saikiran792-code](https://github.com/saikiran792-code)

---

Built as a full-stack development project to simplify the job application tracking process.
