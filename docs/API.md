# API Documentation

Base URL: `/api/v1`

All protected routes require:

```http
Authorization: Bearer <accessToken>
```

Responses follow:

```json
{
  "success": true,
  "message": "Success",
  "data": {}
}
```

Paginated responses include `meta.page`, `meta.limit`, `meta.total`, and `meta.totalPages`.

## Auth

- `POST /auth/register` - create user and send OTP.
- `POST /auth/login` - returns user, access token, refresh token.
- `POST /auth/verify-email` - verify OTP.
- `POST /auth/forgot-password` - send reset OTP.
- `POST /auth/reset-password` - reset password by OTP.
- `POST /auth/refresh` - rotate access and refresh token.
- `GET /auth/me` - current user.

## Dashboards

- `GET /dashboard/admin` - admin metrics, revenue, task status, leaves.
- `GET /dashboard/employee` - assigned tasks, attendance, notifications.
- `GET /dashboard/client` - client projects, deliverables, feedback.

## Projects

- `GET /projects?page=1&limit=10&search=pms`
- `POST /projects`
- `GET /projects/:id`
- `PATCH /projects/:id`
- `DELETE /projects/:id`

Project status: `PENDING`, `IN_PROGRESS`, `COMPLETED`, `ON_HOLD`, `CANCELLED`.

## Tasks

- `GET /tasks?projectId=&status=&search=`
- `POST /tasks`
- `PATCH /tasks/:id`
- `DELETE /tasks/:id`
- `POST /tasks/:id/comments`

Task status: `TODO`, `IN_PROGRESS`, `REVIEW`, `COMPLETED`.

Priority: `LOW`, `MEDIUM`, `HIGH`, `CRITICAL`.

## Workspace

- `GET /users`
- `GET /clients`
- `POST /clients`
- `PATCH /clients/:id`
- `POST /attendance/check-in`
- `POST /attendance/check-out`
- `GET /attendance`
- `GET /leaves`
- `POST /leaves`
- `PATCH /leaves/:id`
- `GET /files`
- `POST /files` as `multipart/form-data` with `file`, optional `projectId`, `taskId`.
- `GET /messages?projectId=`
- `POST /messages`
- `GET /notifications`
- `PATCH /notifications/:id/read`
- `GET /reports`

## Socket.IO

Connect to backend root with auth:

```ts
io("http://localhost:5000", { auth: { token: accessToken } });
```

Client events:

- `project:join`
- `project:leave`

Server events:

- `project:updated`
- `task:created`
- `task:updated`
- `task:commented`
- `message:new`
- `file:uploaded`
- `notification:new`
