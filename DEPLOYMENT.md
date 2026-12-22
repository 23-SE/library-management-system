# Deployment

## API (Render)
- Host: Render web service, root directory `api`, Node 24
- Database: Supabase Postgres (pooled `DATABASE_URL`, direct `DIRECT_URL`)
- Build: `npm install --include=dev && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && node dist/main.js`
- Environment variables: DATABASE_URL, DIRECT_URL, JWT_SECRET, FRONTEND_URL
- Live URL: https://library-api-szrj.onrender.com
- Migrations run automatically on every deploy. The seed does not run on deploy. The initial production data was loaded by running the seed from a developer machine, and books are now managed through the librarian pages.
- **Cold starts (free tier):** Render spins down the API after periods of inactivity. The first request after idle time can take roughly 30 to 60 seconds while the container wakes up. Mitigation options are upgrading to a paid Render instance or configuring an external warm-up ping.

## Client (Vercel)
- Vercel project `library-system`, root directory `client`, connected to GitHub. A merge to `main` deploys production, and each pull request gets a preview deployment
- `vercel.json` rewrites all paths to `index.html` for React Router
- Live URL: https://library-management-system-capstone.vercel.app/
- `VITE_API_URL` lives in the project settings and is baked in at build time, so changing it needs a redeploy
- Preview deployments cannot call the API, because CORS allows only the production address in `FRONTEND_URL`. Test API features on production or locally
- Manual fallback: `cd client && vercel --prod` from a clean checkout of `main`
- Each release gets a smoke test in a private window. Rollback: `vercel alias set <previous-deployment-url> library-management-system-capstone.vercel.app`
- Release: v1.2.0 (git tag on `main`)

## Issues and fixes
- Local start failed with "JwtStrategy requires a secret or key": `JWT_SECRET` was missing from the local `.env`. Added it and listed it in `.env.example`.
- First Render build failed with "Unknown command: prisma": the build command used `npm prisma` instead of `npx prisma`. Corrected.
- `dotenv` was imported in `main.ts` but not in `package.json`. Added it as an explicit dependency.
- CORS allows only the exact address in FRONTEND_URL, with no trailing slash. Any other address, including Vercel preview URLs, shows 'Failed to fetch'.
- Live catalog showed "Failed to fetch": `FRONTEND_URL` on Render still held a placeholder, so the browser blocked the API calls (CORS). Set it to the Vercel URL, with no trailing slash, and the API redeployed.
- A build can succeed and still crash at load: `main.jsx` wrapped the app in an `AuthProvider` whose import was removed in a merge. Removed the unused wrapper.
- Merge conflict leftovers were committed in `App.jsx` and fixed. Vercel preview builds now check the client on every pull request. The API has no CI build yet.
- The API changed `GET /books` to return `{ data, total, page, limit }` while the client expected an array, which blanked the catalog. The client now reads `res.data.data` and paginates through results.
- Every catalogue card searched Open Library separately in the browser, which caused `ERR_CONNECTION_TIMED_OUT`. The API now resolves each cover once when a book is created or its ISBN changes and stores it in `coverUrl`. The client shows `coverUrl`, then the ISBN cover URL, then a letter tile.
- v1.1.0 shipped an older `BookCard` that still searched Open Library per card and ignored the stored cover, because a conflict resolution kept the wrong file version. Found in a post-release check and fixed in v1.1.1 (#25) with a shared `BookCover` component.
- PR #29 merged while its Vercel check was failing. A stray branch name left in `client/src/index.css` during conflict resolution broke CSS minification, so Vercel kept the previous deployment live. Fixed in #33 and later merges did not reach production until then.
- Local development was pointed at the production Supabase database, so local tests wrote to live data. Local development now uses a Docker Postgres container (port 5434), and the e2e tests use a separate container (port 5433) and refuse to run against any non-local database.
- Local development was pointed at the production Supabase database, so local tests wrote to live data. Local development now uses a Docker Postgres container (port 5434), and the e2e tests use a separate container (port 5433) and refuse to run against any non-local database.

## Known follow-ups
- `npm audit` reports vulnerabilities. Not fixed today, to avoid breaking upgrades.
- The free Render plan sleeps when idle, causing a cold-start delay on first requests. Upgrade the plan or add a warm-up ping to mitigate.
- Cancelling borrow requests or bookings is not built.
- The API has no CI build.