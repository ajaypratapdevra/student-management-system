# Student Management System

Node.js + Express + MongoDB Atlas, deployable to Google Cloud Run.

## Run locally

    cp .env.example .env    # then put your Atlas connection string in .env
    npm ci
    npm run dev             # http://localhost:8080

## Test

    bash scripts/smoke-test.sh http://localhost:8080
    npm run test:postman

## API

| Method | Path | Purpose |
|---|---|---|
| GET | /health | App and database status |
| POST | /api/students | Create |
| GET | /api/students | List (`page`, `limit`, `course`, `search`) |
| GET | /api/students/:studentId | Read one |
| PUT | /api/students/:studentId | Replace all editable fields |
| PATCH | /api/students/:studentId | Update some fields |
| DELETE | /api/students/:studentId | Delete |

## Deploy

See the deployment guide (SOLUTION.md) for the Cloud Run and Secret Manager commands.
