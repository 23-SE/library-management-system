# Library Management System

A full-stack library app: browse and search books, keep a reading list, request borrows, book study spaces, and librarian admin tools. Supports SDG 4, Quality Education, by widening access to books and study space.

## Live
- App: https://library-management-system-capstone.vercel.app
- API: https://library-api-szrj.onrender.com
(The API sleeps when idle, so the first request can take about a minute.)

## Tech stack
React (Vite), NestJS, TypeScript, PostgreSQL (Supabase), Prisma, JWT auth, Jest and Supertest, Render, Vercel

## Features
- Catalog browsing with live search and genre filter
- Reading list with a count in the navbar
- Registration and login with JWT, role-based access (patron, librarian)
- Borrow requests with fine calculation, and librarian admin routes
- Space booking with conflict detection
- Book reviews and star ratings (advanced feature)

## Screenshots
![Catalog](docs/screenshots/catalog.png)
![Book detail with reviews](docs/screenshots/book-detail.png)

## Setup
1. Clone the repository.
2. api: `cd api && npm install`, copy `.env.example` to `.env` and fill it in, then `npx prisma generate`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run start:dev`
3. client: `cd client && npm install`, create `.env` with `VITE_API_URL=http://localhost:3000`, then `npm run dev`

## Tests
`cd api && npm test`
Unit tests: `cd api && npm test`

E2E tests need a local Postgres. They refuse to run against any non-local database.
1. `docker run --name lib-test-db -e POSTGRES_PASSWORD=test -e POSTGRES_DB=library_test -p 5433:5432 -d postgres:16`
2. In a fresh terminal: `export DATABASE_URL="postgresql://postgres:test@localhost:5433/library_test" DIRECT_URL="postgresql://postgres:test@localhost:5433/library_test" JWT_SECRET="e2e-secret"`
3. `cd api && npx prisma migrate deploy && npm run test:e2e`

## Known Limitations
- new Date().toISOString() gives the UTC date, so the "past date" check can be off by a day near midnight in other time zones.
- Times compare as strings, which only works for zero-padded HH:MM. Make sure the DTO enforces that format.

## Team
See CONTRIBUTIONS.md. Deployment details are in DEPLOYMENT.md.
