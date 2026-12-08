# Database Schema Design & Migrations

This document summarizes the PostgreSQL data layer managed with Prisma ORM in `api/prisma/schema.prisma`.

## Core Entities & Enums

- **`Role` enum**: `PATRON`, `LIBRARIAN`
- **`User`**: `id`, `email` (unique), `name`, `passwordHash`, `role`, `createdAt`; relates to `Review`, `BorrowRequest`, and `Booking`.
- **`Genre`**: `id`, `name` (unique), `slug` (unique); relates to `Book`.
- **`Book`**: `id`, `title`, `author`, `isbn` (unique), `totalCopies`, `availableCopies`, `createdAt`, `genreId` (indexed foreign key referencing `Genre.id`).
- **`Review`**: `id`, `rating`, `comment`, `createdAt`, `bookId`, `userId` with `@@unique([bookId, userId])`, `@@index([bookId])`, `@@index([userId])`, and `onDelete: Cascade` to `Book` and `User`.
- **`BorrowRequest` / `Space` / `Booking`**: Circulation and study-space reservation tables with `BorrowStatus` and `BookingStatus` enums.

## Migrations

1. `20261108125406_init` — Creates `Role`, `User`, `Genre`, and `Book` tables, unique indexes, and `Book_genreId_idx`.
2. `20261108134003_add_review` — Creates `Review` table, `Review_bookId_userId_key`, `Review_bookId_idx`, and cascade foreign keys.
3. `20261201170731_add_borrows_and_bookings` — Adds `BorrowStatus`, `BookingStatus`, `BorrowRequest`, `Space`, and `Booking`.
4. `20261208000000_add_review_user_index` — Adds `Review_userId_idx` on `Review(userId)` for user-scoped review lookups.

## Seeding

`api/prisma/seed.ts` upserts 4 genres (`Fiction`, `Science`, `Technology`, `History`), 20 books across those genres, and 2 study spaces.
