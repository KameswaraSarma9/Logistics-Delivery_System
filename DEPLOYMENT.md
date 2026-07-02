# Deployment Guide: Vercel (frontend) + Render (backend)

This project ships with `render.yaml` (repo root) and `frontend/vercel.json` so both
platforms can auto-configure themselves from the repo instead of manual dashboard setup.

## 1. Push to GitHub
Push the whole `logistics-app/` folder (including `render.yaml`) to a GitHub repo.

## 2. Deploy the backend on Render (via Blueprint)
1. Go to https://dashboard.render.com/blueprints → **New Blueprint Instance**.
2. Connect your GitHub repo. Render will detect `render.yaml` automatically and
   pre-fill the service (root dir `backend`, build/start commands, health check).
3. You'll be prompted to fill in the env vars marked `sync: false`:
   - `MONGO_URI` — your MongoDB Atlas connection string
   - `JWT_SECRET` — any long random string
   - `CLIENT_URL` — leave a placeholder for now (e.g. `http://localhost:5173`), you'll update it in step 4
   - Stripe/Razorpay/SMTP/Google Maps keys — optional, leave blank to skip those features
4. Click **Apply**. Render builds and deploys. Copy the resulting URL, e.g.
   `https://logistics-backend.onrender.com`.
5. Verify: visit `https://logistics-backend.onrender.com/api/health` → should return `{"status":"ok"}`.

## 3. Deploy the frontend on Vercel
1. Go to https://vercel.com/new → import the same GitHub repo.
2. Set **Root Directory** to `frontend`. Vercel will read `vercel.json` automatically
   for the build command, output directory, and SPA rewrite rule (so client-side
   routes like `/admin` don't 404 on refresh).
3. Add environment variables in the Vercel project settings:
   - `VITE_API_URL` = `https://logistics-backend.onrender.com/api`
   - `VITE_SOCKET_URL` = `https://logistics-backend.onrender.com`
   - `VITE_GOOGLE_MAPS_API_KEY`, `VITE_RAZORPAY_KEY_ID` — optional
4. Click **Deploy**. Copy your Vercel URL, e.g. `https://logistics-app.vercel.app`.

## 4. Connect them
1. Back in Render → your service → **Environment** tab → update `CLIENT_URL` to your
   real Vercel URL (no trailing slash).
2. Render auto-redeploys on env var change (or trigger manually via **Manual Deploy**).
   This matters because `server.js` uses `CLIENT_URL` for CORS and the Socket.IO
   allowed origin.
3. Reload your Vercel site and test register/login and real-time order updates.

## 5. MongoDB Atlas checklist
- Cluster created, connection string copied into `MONGO_URI`.
- **Network Access** → allow `0.0.0.0/0` (or Render's static outbound IPs if you've
  enabled that add-on) so Render can reach your cluster.
- **Database Access** → a user with read/write on your database.

## Common issues
| Symptom | Likely cause |
|---|---|
| CORS error in browser console | `CLIENT_URL` on Render doesn't exactly match the Vercel domain (check trailing slash, http vs https) |
| Socket.IO won't connect | `VITE_SOCKET_URL` has a stray `/api` suffix — it shouldn't |
| First request after idle is slow (~30s) | Render free tier spins down after inactivity — normal on free tier |
| Invoice PDFs disappear after redeploy | Render free tier has an ephemeral filesystem; move `/uploads` to S3/Cloudinary for persistence in production |
| 404 on page refresh (e.g. `/admin`) | Missing SPA rewrite — already handled by `frontend/vercel.json` in this repo |
