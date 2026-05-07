# Team Task Manager API

## Setup

1. Copy `.env.example` to `.env` and set:
   - `MONGODB_URI` (MongoDB Atlas connection string)
   - `JWT_SECRET`
2. Install dependencies:
   - `npm install`
3. Run:
   - `npm run dev`

## Endpoints

- `GET /api/health`
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me` (Bearer token)
- `POST /api/auth/logout` (Bearer token; token removal is handled by the client)
- `GET /api/teams` (Bearer token)
- `POST /api/teams` (Bearer token)
- `GET /api/projects` (Bearer token)
- `POST /api/projects` (Bearer token)
- `GET /api/projects/:projectId` (Bearer token)
- `PATCH /api/projects/:projectId` (Bearer token)
- `DELETE /api/projects/:projectId` (Bearer token)
- `GET /api/tasks?projectId=...` (Bearer token)
- `GET /api/tasks?teamId=...` (alias) (Bearer token)
- `POST /api/tasks` (Bearer token)
- `PATCH /api/tasks/:taskId` (Bearer token)
- `DELETE /api/tasks/:taskId` (Bearer token)

