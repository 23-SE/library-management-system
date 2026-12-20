# Deployment

## API (Render)
- Host: Render web service, root directory `api`, Node 24
- Database: Supabase Postgres (pooled `DATABASE_URL`, direct `DIRECT_URL`)
- Build: `npm install --include=dev && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && node dist/main.js`
- Environment variables: DATABASE_URL, DIRECT_URL, JWT_SECRET, FRONTEND_URL
- Live URL: https://library-api-szrj.onrender.com
- Migrations run automatically on every deploy. The seed is not run in production.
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
- Merge conflict leftovers were committed in `App.jsx`. Vercel previews now build the client on every PR
- The API changed `GET /books` to return `{ data, total, page, limit }` while the client expected an array, which blanked the catalog. The client now reads `res.data.data` and paginates through results.
- Every catalogue card searched Open Library separately, which caused ERR_CONNECTION_TIMED_OUT. Covers now load directly by ISBN, with an optional coverUrl override and a letter tile fallback.
- PR #29 merged while its Vercel check was failing due to a stray branch name (`feat/book-cover-component`) left in `client/src/index.css` during conflict resolution, breaking Lightning CSS minification. Vercel kept the prior successful deployment live until fixed in `fix/vercel-build`.

## Known follow-ups
- `npm audit` reports vulnerabilities. Not fixed today, to avoid breaking upgrades.
- The free Render plan sleeps when idle, causing a cold-start delay on first requests. Upgrade the plan or add a warm-up ping to mitigate.