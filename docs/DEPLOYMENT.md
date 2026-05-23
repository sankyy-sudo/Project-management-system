# Deployment

## Backend on Railway or Render

Set root directory to `backend`.

Environment variables:

- `DATABASE_URL`
- `JWT_ACCESS_SECRET`
- `JWT_REFRESH_SECRET`
- `JWT_ACCESS_EXPIRES_IN`
- `JWT_REFRESH_EXPIRES_IN`
- `FRONTEND_URL`
- SMTP variables for Nodemailer
- Cloudinary variables for uploads

Build command:

```bash
npm install && npm run prisma:generate && npm run build
```

Start command:

```bash
npm run prisma:deploy && npm run start
```

## Frontend on Vercel

Set root directory to `frontend`.

Environment variables:

- `NEXT_PUBLIC_API_URL=https://your-api.example.com/api/v1`
- `NEXT_PUBLIC_SOCKET_URL=https://your-api.example.com`

Build command:

```bash
npm run build
```

## Database

Use managed PostgreSQL. Apply migrations from backend release with:

```bash
npm run prisma:deploy
```
