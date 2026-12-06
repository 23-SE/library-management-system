# Deployment

## API (Render)
- Host: Render web service, root directory `api`, Node 24
- Database: Supabase Postgres (pooled `DATABASE_URL`, direct `DIRECT_URL`)
- Build: `npm install --include=dev && npx prisma generate && npm run build`
- Start: `npx prisma migrate deploy && node dist/main.js`
- Environment variables: DATABASE_URL, DIRECT_URL, JWT_SECRET, FRONTEND_URL
- Live URL: https://library-api-szrj.onrender.com

## Client (Vercel)
- Deployed with the Vercel CLI from `client/`, with `VITE_API_URL` set to the API URL
- `vercel.json` rewrites all paths to `index.html` for React Router
- Live URL: https://library-management-system-capstone.vercel.app/
- Deployed from a clean checkout of `main` with `cd client && vercel --prod`. The Vercel project is `library-system`, and the capstone address is attached to it.
- `VITE_API_URL` lives in the project settings and is baked in at build time, so changing it needs a redeploy.
- A production deploy goes live immediately, so each release gets a smoke test in a private window. Rollback: `vercel alias set <previous-deployment-url> library-management-system-capstone.vercel.app`.
- Automatic deployment was set up at vercel.dev
- Commit deployed: 5c114ef

## Issues and fixes
- Local start failed with "JwtStrategy requires a secret or key": `JWT_SECRET` was missing from the local `.env`. Added it and listed it in `.env.example`.
- First Render build failed with "Unknown command: prisma": the build command used `npm prisma` instead of `npx prisma`. Corrected.
- `dotenv` was imported in `main.ts` but not in `package.json`. Added it as an explicit dependency.
- CORS now allows the deployed frontend through `FRONTEND_URL`.
- Live catalog showed "Failed to fetch": `FRONTEND_URL` on Render still held a placeholder, so the browser blocked the API calls (CORS). Set it to the Vercel URL, with no trailing slash, and the API redeployed.
- A build can succeed and still crash at load: `main.jsx` wrapped the app in an `AuthProvider` whose import was removed in a merge. Removed the unused wrapper.
- Merge conflict leftovers were committed in `App.jsx`. Fixed, and added a follow-up to run the build on every pull request.
- The API changed `GET /books` to return `{ data, total, page, limit }` while the client expected an array, which blanked the catalog. The client now reads `res.data.data` and requests up to 50 books.
- CORS allows only the exact address in `FRONTEND_URL`, so other addresses show "Failed to fetch".
- Cover lookups call Open Library from the browser and can time out. Letter tiles are shown when they do.

## Known follow-ups
- `npm audit` reports vulnerabilities. Not fixed today, to avoid breaking upgrades.
- The free Render plan sleeps when idle, so the first request can be slow.