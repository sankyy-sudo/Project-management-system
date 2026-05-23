<<<<<<< HEAD
# Computing Mind Technology PMS

Enterprise project management system built with Next.js 15, TypeScript, Express, Prisma, PostgreSQL, JWT auth, RBAC, Socket.IO, Cloudinary, Nodemailer, Redux Toolkit, React Hook Form, Zod, Tailwind CSS, and ShadCN-style reusable UI components.

## Structure

- `backend` - Express API, Prisma schema, services, controllers, middleware, validators, Socket.IO.
- `frontend` - Next.js App Router dashboard with protected SaaS UI patterns.
- `docs` - API and deployment notes.

## Local Setup

1. Copy environment files:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

2. Start PostgreSQL:

```bash
docker compose up postgres
```

3. Install dependencies and prepare the database:

```bash
npm install
npm run prisma:generate -w backend
npm run prisma:migrate -w backend
npm run seed -w backend
```

4. Start the apps:

```bash
npm run dev
```

Frontend: `http://localhost:3000`  
Backend: `http://localhost:5000`

Seed login:

- `admin@computingmindtechnology.com`
- `Password@123`

## Production

- Frontend: deploy `frontend` to Vercel.
- Backend: deploy `backend` to Railway or Render.
- Database: PostgreSQL 16.
- Run `npm run prisma:deploy -w backend` during backend release.

## Modules Included

Authentication, dashboards, projects, milestones, tasks, subtasks, comments, task history, time tracking, chat, attendance, leaves, clients, invoices, feedback, files, notifications, analytics, RBAC, pagination, search, validation, global errors, rate limiting, Helmet, CORS, logging, Docker, and seed data.
=======
# Project-management-system
Project-management-system
>>>>>>> 10cfc3db9e596aaebd37ddcfcfa69001336f223c
