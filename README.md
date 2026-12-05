# Library Management System

A full-stack library app: browse and search books, keep a reading list, request borrows, book study spaces, and librarian admin tools. Supports SDG 4, Quality Education, by widening access to books and study space.

## Live
- App: https://library-management-system-capstone.vercel.app
- API: https://library-api-szrj.onrender.com
(The API sleeps when idle, so the first request can take about a minute.)

## Tech stack
React (Vite), NestJS, TypeScript, PostgreSQL (Supabase), Prisma, JWT auth, Jest and Supertest, Render, Vercel

## Features
- (list each, plus the advanced feature)

## Setup
1. Clone the repo.
2. api: `cd api && npm install`, copy `.env.example` to `.env` and fill it in, then `npx prisma generate`, `npx prisma migrate dev`, `npx prisma db seed`, `npm run start:dev`
3. client: `cd client && npm install`, create `.env` with `VITE_API_URL=http://localhost:3000`, then `npm run dev`

## Tests
`cd api && npm test`

## Screenshots
(add after the UI pass)

## Team
See CONTRIBUTIONS.md. Deployment details are in DEPLOYMENT.md.