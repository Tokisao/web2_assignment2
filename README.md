# Assignment 2 — Web Application Architecture with Express

- **Student:** Zharylgapova Dayana
- **Group:** SE-2538
- **Last digit of student ID:** 0
- **Variant:** 0 (`tasks`)

## How to install and run

```bash
npm install
npm start
npm run dev
```

## Endpoints

- `GET /` — API info and endpoint list
- `GET /api/tasks` — list tasks (optional query filter: `?status=todo|in-progress|done`)
- `GET /api/tasks/:id` — get task by ID
- `POST /api/tasks` — create a new task
- `PUT /api/tasks/:id` — replace a task (full validation)
- `PATCH /api/tasks/:id` — partially update a task (partial validation)
- `DELETE /api/tasks/:id` — delete a task by ID

## Architecture

Every incoming request first receives a UUID in `requestId` middleware (`X-Request-Id`), is logged with duration and short ID in `logger`, and has its JSON body parsed by `express.json()`. Next, `app.js` routes `/` to the info controller and mounts `/api/tasks` on `tasks.routes.js`. Validation middleware checks the payload using rules from `tasks.model.js` before `tasks.controller.js` calls the model to read or write `data/tasks.json`. Unknown routes reach `notFound`, and any thrown or async errors are caught by the centralized `errorHandler`.

## What Express replaced

- Manual stream reading and JSON body parsing replaced by `express.json()`.
- Manual regex/URL routing and query/param parsing replaced by `express.Router()`, `req.params`, and `req.query`.
- Manual status/header response helpers replaced by `res.status()`, `res.set()`, and `res.json()`.
- Ad-hoc try/catch wiring and unhandled promise risk replaced by Express 5 async error forwarding into the centralized `(err, req, res, next)` handler.

## AI usage statement
Postman collection, and documentation were drafted with AI assistance and manually reviewed, tested, and verified.