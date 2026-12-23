# Library Management System

A full-stack library app: browse and search books, keep a reading list, request borrows, book study spaces, and librarian admin tools. Supports SDG 4, Quality Education, by widening access to books and study space.

## Live
- App: https://library-management-system-capstone.vercel.app
- API: https://library-api-szrj.onrender.com
(The API sleeps when idle, so the first request can take about a minute.)

## Tech stack
React (Vite), NestJS, TypeScript, PostgreSQL (Supabase), Prisma, JWT auth, Jest and Supertest, Render, Vercel

## Features
- Catalog browsing with live search, genre filter, sorting, and pagination
- Reading list with a live count in the navbar
- Registration and login with JWT (including password visibility toggle) and role-based access (patron, librarian)
- Borrow requests with fine calculation and a librarian dashboard to approve, reject, lend, and return (`/librarian`)
- Librarian book manager (`/librarian/books`): create, edit, and remove books. Removal is a soft delete, so request history is kept
- Covers are resolved on the server when a book is created without a cover URL and when its ISBN changes (ISBN first, then a title and author search), stored in `coverUrl`, and shown with a letter tile fallback
- Space booking with conflict detection, including a list of your own bookings
- Librarian bookings view (`/librarian/bookings`), read-only
- Sorting on the catalogue, reading list, request lists and Manage Books, with success and error feedback on actions
- Book reviews and star ratings (advanced feature)

## Screenshots

<details open>
<summary><strong>Catalog</strong></summary>

![Catalog](docs/screenshots/catalog.png)

</details>

<details>
<summary><strong>Book detail with reviews</strong></summary>

![Book detail with reviews](docs/screenshots/book-detail.png)

</details>

<details>
<summary><strong>Reading list</strong></summary>

![Reading list](docs/screenshots/reading-list.png)

</details>

<details>
<summary><strong>Space booking</strong></summary>

![Space booking](docs/screenshots/space-booking.png)

</details>

<details>
<summary><strong>Requests</strong></summary>

![Requests](docs/screenshots/requests.png)

</details>

<details>
<summary><strong>Requests Management</strong></summary>

![Requests Management](docs/screenshots/manage-requests.png)

</details>

<details>
<summary><strong>Manage Books</strong></summary>

![Manage Books](docs/screenshots/manage-books.png)

</details>

<details>
<summary><strong>Login</strong></summary>

![Login](docs/screenshots/login.png)

</details>

<details>
<summary><strong>Librarian bookings</strong></summary>

![Librarian bookings](docs/screenshots/librarian-bookings.png)

</details>


## Setup
1. Clone the repository.
2. api: `cd api && npm install`, copy `.env.example` to `.env` and point `DATABASE_URL` and `DIRECT_URL` at a local Postgres, for example `docker run --name lib-dev-db -e POSTGRES_PASSWORD=dev -e POSTGRES_DB=library_dev -p 5434:5432 -d postgres:16` with `postgresql://postgres:dev@localhost:5434/library_dev` for both. Do not point local development at the production database. Then run `npx prisma generate`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run start:dev`
3. client: `cd client && npm install`, create `.env` with `VITE_API_URL=http://localhost:3000`, then `npm run dev`

## Tests
`cd api && npm test`

E2E tests need a local Postgres. They refuse to run against any non-local database.
1. `docker run --name lib-test-db -e POSTGRES_PASSWORD=test -e POSTGRES_DB=library_test -p 5433:5432 -d postgres:16`
2. In a fresh terminal: `export DATABASE_URL="postgresql://postgres:test@localhost:5433/library_test" DIRECT_URL="postgresql://postgres:test@localhost:5433/library_test" JWT_SECRET="e2e-secret"`
3. `cd api && npx prisma migrate deploy && npm run test:e2e`

## Environment variables

API (`api/.env`): `DATABASE_URL` (pooled connection), `DIRECT_URL` (direct connection, used by migrations), `JWT_SECRET`, `FRONTEND_URL` (the deployed client address, no trailing slash; leave unset locally).
Client (`client/.env`): `VITE_API_URL` (the API address).

## Known Limitations
- No cancellation flow exists for borrow requests or study-space bookings.
- The librarian bookings view (`/librarian/bookings`) is read-only.
- The API uses `new Date().toISOString()` for UTC dates, so the "past date" check can be off by a day near midnight in other time zones.
- Times compare as strings, which only works for zero-padded `HH:MM`.
- Free hosting: the Render API sleeps when idle, so the first request can take about a minute.
- `npm audit` reports vulnerabilities that were not upgraded before submission, to avoid breaking changes.
- E2E tests need a local Postgres instance (see Tests).
- Covers come from Open Library. The API tries the ISBN first and, if that fails, takes the first title and author match, which can be a different edition. Librarians can override any cover with a cover URL. A missing cover or an unreachable service falls back to a letter tile.
- Emptying the cover URL field while editing a book does not clear an existing cover.

## API notes
- Protected routes expect `Authorization: Bearer <token>` from `POST /auth/login`.
- `GET /books` returns `{ data, total, page, limit }` for active (`isActive: true`) books. The catalog requests 8 books per page and the librarian book manager requests 10.
- `GET /genres` returns a plain array.
- Librarian-only routes (`POST /books`, `PATCH /books/:id`, `DELETE /books/:id`, and request status updates) return 403 for patrons and 401 without a token.
- `DELETE /books/:id` marks the book inactive instead of deleting it.
- `POST /bookings` creates a space booking (409 on overlap), `GET /bookings/mine` lists the caller's bookings, and `GET /bookings` is librarian only.

## Schema Decisions
### Why Books Are Soft Deleted

`Book` has `isActive Boolean @default(true)`, and `DELETE /books/:id` sets it to false instead of removing the row. A hard delete would null `BorrowRequest.bookId` (`SetNull`), so history would no longer say which book was borrowed, and the `Review` cascade would delete the book's reviews. Soft delete hides the book from the catalogue and blocks new requests while keeping both. The trade-off is that every catalogue query must filter on `isActive`.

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
