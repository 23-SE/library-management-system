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
![Reading list](docs/screenshots/reading-list.png)
![Space booking](docs/screenshots/space-booking.png)
![Login](docs/screenshots/login.png)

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

## Environment variables

API (`api/.env`): `DATABASE_URL` (pooled connection), `DIRECT_URL` (direct connection, used by migrations), `JWT_SECRET`, `FRONTEND_URL` (the deployed client address, no trailing slash; leave unset locally).
Client (`client/.env`): `VITE_API_URL` (the API address).

## Known Limitations
- new Date().toISOString() gives the UTC date, so the "past date" check can be off by a day near midnight in other time zones.
- Times compare as strings, which only works for zero-padded HH:MM.
- Free hosting: the API sleeps when idle, so the first request can take about a minute.
- Book covers are looked up by title from Open Library at runtime. If it is slow or unreachable, a letter tile is shown instead.
- The catalog loads up to 50 books and has no page controls yet.
- `npm audit` reports vulnerabilities that were not upgraded before submission, to avoid breaking changes.
- E2E tests need a local Postgres (see Tests).
- Borrow requests with fine calculation and librarian-only admin routes (API, covered by unit and e2e tests)
- The book detail page shows a letter tile instead of a cover.

## API notes
- Protected routes expect `Authorization: Bearer <token>` from `POST /auth/login`.
- `GET /books` returns `{ data, total, page, limit }`. The client requests up to 50 books per call.
- `GET /genres` returns a plain array.
- Librarian-only routes return 403 for patrons and 401 without a token.

## Schema Decisions

### Why `Book` References `Genre` Rather Than Embedding It

In `api/prisma/schema.prisma`, `Genre` is modeled as its own table (`id`, `name`, `slug`) and `Book` links to it via a `genreId` foreign key (`@relation(fields: [genreId], references: [id])` with `@@index([genreId])`) rather than embedding genre strings or objects inside each `Book` row:

1. **Single source of truth:** Updating a genre's display `name` or URL `slug` happens in one row on `Genre` instead of updating every matching `Book` record.
2. **Referential integrity & consistent filtering:** Unique constraints on `Genre.name` and `Genre.slug` plus the foreign key on `Book.genreId` prevent typos/variants (e.g., `"Sci-Fi"` vs `"Science Fiction"`) from fragmenting catalog filters.
3. **Independent lifecycle:** Genres can exist and be listed on `GET /genres` even when zero books are currently assigned to them.
4. **Indexed joins and aggregations:** `@@index([genreId])` supports fast SQL filtering and per-genre counts without scanning unstructured text.
5. **Explicit deletion rules:** Relational foreign keys let the schema enforce `ON DELETE RESTRICT` (preventing removal of genres with books) while cascade rules on `Review` (`onDelete: Cascade`) and `SetNull` on `BorrowRequest.bookId` protect historical records.

### Prisma vs. Document Database Modeling

Modeling in Prisma + PostgreSQL differs from a document database (such as MongoDB) in two main ways:

- **Schema-enforced relations and migrations:** Rather than embedding subdocuments and enforcing references in application code, Prisma declares foreign keys and unique constraints (`@@unique([bookId, userId])` on `Review`) in `schema.prisma` and tracks every change as deterministic SQL files in `api/prisma/migrations/`.
- **Generated type-safe joins:** `prisma.book.findMany({ include: { genre: true, reviews: true } })` returns compile-time typed nested results directly from the relational schema.

## Team
See CONTRIBUTIONS.md. Deployment details are in DEPLOYMENT.md.
