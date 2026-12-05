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
- Commit deployed: 72a8459 

## Issues and fixes
- Local start failed with "JwtStrategy requires a secret or key": `JWT_SECRET` was missing from the local `.env`. Added it and listed it in `.env.example`.
- First Render build failed with "Unknown command: prisma": the build command used `npm prisma` instead of `npx prisma`. Corrected.
- `dotenv` was imported in `main.ts` but not in `package.json`. Added it as an explicit dependency.
- CORS now allows the deployed frontend through `FRONTEND_URL`.
- Live catalog showed "Failed to fetch": `FRONTEND_URL` on Render still held a placeholder, so the browser blocked the API calls (CORS). Set it to the Vercel URL, with no trailing slash, and the API redeployed.

## Known follow-ups
- `npm audit` reports vulnerabilities. Not fixed today, to avoid breaking upgrades.
- The free Render plan sleeps when idle, so the first request can be slow.