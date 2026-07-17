# Pulseboard — MERN Task Management

Pulseboard is a creative, responsive task-management application with JWT authentication, protected user-owned task data, search, filters, sorting, pagination, toast feedback, and subtle motion. It is designed as an assignment-ready MERN project.

## Technology stack

- **Frontend:** React 18, Vite, React Router, Axios, Framer Motion, Lucide, React Hot Toast
- **Backend:** Node.js, Express, MongoDB/Mongoose, JWT, bcryptjs, Zod
- **Quality/security:** Helmet, CORS allowlist, rate limiting, Mongo query sanitization, payload limits, server/client validation
- **CI:** GitHub Actions

## Step-by-step: how this project was made

1. Created separate `frontend` and `backend` apps to keep client and REST API concerns isolated.
2. Modelled `User` and `Task` in Mongoose. Every task stores an `owner` id; every read, update, and delete query includes that owner id, so users can never access another user's task.
3. Added registration and login endpoints. Passwords are hashed with bcrypt (12 rounds); the API returns a signed JWT only after successful authentication.
4. Added an auth middleware that verifies the bearer token before task routes run.
5. Validated payloads with Zod and Mongoose: valid emails, an 8+ character password, nonblank title, enum-only task fields, and a due date that is not in the past.
6. Built task CRUD plus query support for title search, status/priority filters, due/created/priority sorting, and server-side pagination capped at 10 items.
7. Built the React login/register flow and a protected dashboard using hooks, functional components, Axios interceptors, animated cards/modal transitions, responsive CSS, toasts, and accessible action labels.
8. Added security middleware: Helmet headers, CORS restricted to the configured client URL, rate limiting, JSON-size limits, and Mongo operator sanitization.
9. Added a Postman collection, `.env.example`, and a GitHub Actions workflow that installs and build-checks both apps for pushes/PRs to `main`.

## Installation and local run

Prerequisites: Node.js 20+ and a MongoDB connection (local MongoDB or Atlas).

```bash
git clone <your-repository-url>
cd pulseboard-mern
# Edit .env and set MONGO_URI plus a unique 32+ character JWT_SECRET
npm install
npm run install:all
npm run dev
```

Open `http://localhost:5173`. The API runs on `http://localhost:5000`.

## Environment variables

| Variable | Purpose |
| --- | --- |
| `PORT` | API port, e.g. `5000` |
| `MONGO_URI` | MongoDB connection URI |
| `JWT_SECRET` | Unique 32+ character signing secret |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `1d` |
| `CLIENT_URL` | Allowed frontend origin |

Never commit your `.env` file.

## API documentation

Import `docs/Pulseboard.postman_collection.json` into Postman. Set `token` from the login response.

| Method | Endpoint | Description |
| --- | --- | --- |
| POST | `/api/auth/register` | Create an account |
| POST | `/api/auth/login` | Get JWT session |
| GET | `/api/tasks` | List own tasks; accepts `page`, `limit`, `search`, `status`, `priority`, `sort` |
| POST | `/api/tasks` | Create a task |
| PUT | `/api/tasks/:id` | Update own task |
| DELETE | `/api/tasks/:id` | Delete own task |

Task endpoints require `Authorization: Bearer <token>`. Success uses `200`, `201`, or `204`; validation uses `422`; missing authentication uses `401`; inaccessible/nonexistent tasks use `404`.

## Folder structure

```text
backend/        Express API
  config/ controllers/ middleware/ models/ routes/ utils/
frontend/       React/Vite client
  src/components/ src/context/ src/pages/ src/services/
.github/        GitHub Actions CI workflow
docs/           Postman collection
```

## Suggested Git history

```text
Initial project setup
Implement secure JWT authentication
Add validated task CRUD APIs
Complete responsive dashboard
Configure CI pipeline and API documentation
```

## Tests

Run the backend smoke tests with:

```bash
npm run test --prefix backend
```
