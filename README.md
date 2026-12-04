# RainRoute – Waterlogging and Flooded Road Reporting System

## Stack
React + Vite, React Router, CSS, Express, PostgreSQL, JWT, bcrypt, Multer, Leaflet and OpenStreetMap.

## Run locally
1. Install Node.js 18+ and PostgreSQL 14+.
2. Create database `rainroute_db`.
3. Copy `backend/.env.example` to `backend/.env`; set `DATABASE_URL`, a unique long `JWT_SECRET`, and `CLIENT_URL`.
4. From `backend`: `npm install`; apply schema with `psql "$DATABASE_URL" -f database/schema.sql`; run `npm run seed`; then `npm run dev`.
5. Copy `frontend/.env.example` to `frontend/.env`; from `frontend` run `npm install` and `npm run dev`.
6. Open http://localhost:5173. API defaults to port 5000.

Demo accounts: `admin@rainroute.local` / `DemoPass123!`; `user@rainroute.local` / `DemoPass123!`.

## Included
JWT registration/login, bcrypt password hashing, role middleware, report create/read/update/delete, owner-only changes, image upload validation (JPG/PNG/WEBP, 5 MB), optional paired GPS coordinates, severity/status/location filters, map markers only for actual GPS coordinates, admin status endpoint and user activation management.

## API
Auth: `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`.
Reports: `GET /api/reports`, `GET /api/reports/:id`, `POST /api/reports` (multipart form field `photo`), `PUT /api/reports/:id`, `DELETE /api/reports/:id`, `GET /api/my/reports`, `GET /api/dashboard`.
Admin: `GET /api/admin/overview`, `GET /api/admin/users`, `PATCH /api/admin/users/:id`, `PATCH /api/admin/reports/:id/status`.

Use HTTPS, audit logs, backups and hardened token storage before production. Sample GPS point in seed data is clearly labelled as sample data.
