# Team Task Manager

A full-stack collaborative task management web application that helps teams manage projects, assign tasks, track progress, and monitor deadlines with role-based access control.

## Live Demo

* Frontend: https://team-task-manager-app-virid.vercel.app
* Backend API: https://team-task-manager-app-production-ce10.up.railway.app

## Tech Stack

### Frontend

* React.js
* Vite
* Tailwind CSS
* React Router
* Axios

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose

### Authentication

* JWT Authentication
* bcrypt password hashing

## Features

* User Signup/Login
* JWT-based Authentication
* Role-based Access (Admin / Member)
* Project Management
* Task Creation & Assignment
* Task Status Tracking
* Dashboard Overview
* Kanban & Table Task Views
* Dark Mode
* Toast Notifications
* Responsive Modern UI
* Protected Routes
* Activity Logs

## Folder Structure

team-task-manager/
├── client/   # Frontend
└── server/   # Backend

## Run Locally

### Backend Setup

Go to server folder:

```bash
cd server
```

Install dependencies:

```bash
npm install
```

Create `.env` file:

```env
PORT=5000
MONGODB_URI=your_mongodb_url
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
CLIENT_ORIGIN=http://localhost:5173
```

Run backend:

```bash
npm run dev
```

### Frontend Setup

Go to client folder:

```bash
cd client
```

Install dependencies:

```bash
npm install
```

Create `.env` file:

```env
VITE_API_URL=https://team-task-manager-app-production-ce10.up.railway.app
```

Run frontend:

```bash
npm run dev
```

Open:
http://localhost:5173

## Deployment

### Backend Deployment (Railway)

* Deployed on Railway
* Root Directory: `server`
* Environment variables configured
* MongoDB connected

### Frontend Deployment (Vercel)

* Deployed on Vercel
* Root Directory: `client`
* Connected to Railway backend API

## Environment Variables

### Backend

```env
PORT=
MONGODB_URI=
JWT_SECRET=
JWT_EXPIRES_IN=
CLIENT_ORIGIN=
ADMIN_INVITE_CODE=
```

### Frontend

```env
VITE_API_URL=
```

## API Routes

### Auth

* POST `/api/auth/signup`
* POST `/api/auth/login`

### Projects

* GET `/api/projects`
* POST `/api/projects`

### Tasks

* GET `/api/tasks`
* POST `/api/tasks`

## Author

Ayesha Cherkuri
