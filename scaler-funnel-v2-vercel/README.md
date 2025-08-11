
# Scaler Funnel V2 — Vercel Ready

This package is ready to import into Vercel as a **Serverless Function** app.

## Deploy (Dashboard, no CLI)
1. Create a new GitHub repo and upload these files.
2. Go to https://vercel.com → **New Project** → **Import Git Repository**.
3. No build command needed. Vercel will detect:
   - **Static**: `/public` (served as the website)
   - **API**: `/api/server.js` (serverless function wrapping Express)
4. Click **Deploy** → You’ll get `https://<project>.vercel.app`.

### Test
- `/` → landing (public)
- `/quiz.html` → quiz
- `/admin.html` → admin
- `/api/health` → `{ ok: true }`
- `POST /api/leads` → saves lead (ephemeral on Vercel without DB)

## Note on Storage
Vercel serverless **does not persist local files**. The included JSON file DB works locally but is **ephemeral** on Vercel. For persistence, connect MongoDB Atlas (see Notion).
