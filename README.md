# My-Portfolio

The project is organized as three separate applications:

```text
frontend/   Existing React and Vite portfolio
admin/      Separate React, JSX and Tailwind admin application
backend/    Express API using the native MongoDB driver
```

## Install

```powershell
npm install
npm run install:all
```

## Configure

Copy `backend/.env.example` to `backend/.env`, then set:

```env
MONGODB_URI=your-mongodb-uri
MONGODB_DB_NAME=my_portfolio
JWT_SECRET=your-long-random-secret
JWT_EXPIRES_IN=7d
ADMIN_EMAIL=your-admin@example.com
ADMIN_PASSWORD=your-admin-password
CORS_ORIGIN=http://localhost:5174
COOKIE_SECURE=false
COOKIE_SAMESITE=lax
TRUST_PROXY=false
```

`backend/.env` is ignored by Git. Never commit it.

## Local development

Start all three applications:

```powershell
npm run dev
```

Or start them separately:

```powershell
npm run dev:frontend
npm run dev:admin
npm run dev:backend
```

Local URLs:

- Portfolio: `http://localhost:5173`
- Admin: `http://localhost:5174/admin/login`
- API: `http://localhost:5000`
- Health: `http://localhost:5000/api/health`

The admin Vite server proxies `/api` to `http://localhost:5000`, keeping the login cookie same-origin during development.

## Vercel deployment

Deploy the repository root. The root build installs all three applications, builds the portfolio and admin apps, and places the admin app under `/admin`. The API is served by the root `api/[...path].js` serverless function.

Set these project environment variables in Vercel:

```env
MONGODB_URI=your-mongodb-uri
MONGODB_DB_NAME=my_portfolio
JWT_SECRET=your-long-random-secret
ADMIN_EMAIL=your-admin@example.com
ADMIN_PASSWORD=your-admin-password
COOKIE_SECURE=true
COOKIE_SAMESITE=lax
TRUST_PROXY=true
```

For admin image and resume uploads, also set the `CLOUDINARY_*` variables from `backend/.env.example`. The database must be reachable from Vercel.

## Seed the admin

```powershell
npm run seed:admin
```

The seed script reads credentials from `backend/.env`. It does not print the password or MongoDB URI.

## Seed existing projects

```powershell
npm run seed:projects
```

This imports the existing portfolio projects once. Re-running the command does not create duplicates.

## Seed existing skills

```powershell
npm run seed:skills
```

This imports the existing portfolio skills once. Re-running the command does not create duplicates.

## Test login

1. Start MongoDB access, the backend and the admin app.
2. Run `npm run seed:admin`.
3. Open `http://localhost:5174/admin/login`.
4. Sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`.
5. Confirm the protected dashboard opens.
6. Use Logout to clear the session cookie.
