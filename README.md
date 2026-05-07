# Team Task Manager

Full-stack app.

- **Frontend**: React + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB Atlas + Mongoose
- **Auth**: JWT + bcrypt

## Features

- Auth: signup/login/logout, protected routes, roles (admin/member)
- Projects + Tasks CRUD
- Kanban view + table view for tasks
- Dark mode toggle
- Toast notifications, loading & empty states
- Activity logs (backend)

## Folder structure

- `client/` frontend
- `server/` backend API

## Run locally

### 1) Backend

In `server/`:

- Copy `server/.env.example` → `server/.env`
- Set `MONGODB_URI` and `JWT_SECRET`
- Run:
  - `npm install`
  - `npm run dev`

### 2) Frontend

In `client/`:

- Copy `client/.env.example` → `client/.env`
- Run:
  - `npm install`
  - `npm run dev`

Open the app at `http://localhost:5173`.

## Deploy to Railway

### Backend (recommended as a Railway service)

1. Create a new Railway project → **New Service** → deploy from this repo.
2. Set **Root Directory** to `team-task-manager/server`
3. Set environment variables:
   - `MONGODB_URI`
   - `JWT_SECRET`
   - `JWT_EXPIRES_IN` (optional)
   - `ADMIN_INVITE_CODE` (optional)
   - `CLIENT_ORIGIN` (comma-separated list). Example:
     - `https://your-frontend-domain.com,http://localhost:5173`
4. Railway will run:
   - Build: `npm install`
   - Start: `npm start`

### Frontend (Railway or any static host)

If you deploy the frontend to Railway:
1. Create another Railway service with **Root Directory** `team-task-manager/client`
2. Set env var:
   - `VITE_API_BASE_URL` = your backend Railway URL
3. Commands:
   - Build: `npm install && npm run build`
   - Start: `npm run preview -- --host 0.0.0.0 --port $PORT`

Alternatively, deploy the frontend to Vercel/Netlify and set `VITE_API_BASE_URL`.

