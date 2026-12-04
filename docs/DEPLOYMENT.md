# LungLens Deployment & Environment Guide

## 1. Live Environments & Repositories

| Component | Repository | Host / Live URL |
|-----------|------------|-----------------|
| **Frontend (Next.js 15.5 BFF)** | [Charleschtsoi/LungLens](https://github.com/Charleschtsoi/LungLens) (`main`) | [lung-lens-five.vercel.app](https://lung-lens-five.vercel.app) |
| **Backend (ML FastAPI Service)** | [Charleschtsoi/lunglens-backend](https://github.com/Charleschtsoi/lunglens-backend) (`main`) | [charleschtsoi-lunglens-backend.hf.space](https://charleschtsoi-lunglens-backend.hf.space) |
| **HF Space Admin** | — | [huggingface.co/spaces/Charleschtsoi/lunglens-backend](https://huggingface.co/spaces/Charleschtsoi/lunglens-backend) |

---

## 2. Vercel Deployment (Primary Frontend Host)

1. Link Vercel to `Charleschtsoi/LungLens`, branch `main` (`vercel.json` sets `framework: "nextjs"`, `buildCommand: "npm run build"`).
2. Configure **Project → Settings → Environment Variables** (Production & Preview):

| Variable | Required | Value / Notes |
|----------|----------|---------------|
| `BACKEND_API_BASE_URL` | Yes | `https://charleschtsoi-lunglens-backend.hf.space` (server-only) |
| `BACKEND_API_KEY` | Yes | Must match Hugging Face Space `API_KEY` (server-only, sent as `X-API-Key`) |
| `NEXT_PUBLIC_API_URL` | Optional | Legacy fallback; warm-up now goes through `GET /api/health` BFF |

> Never put secrets in `NEXT_PUBLIC_*` variables. Do not set `NEXT_PUBLIC_USE_MOCK` (removed from the codebase).

**Vercel Hobby compatibility:** Image analysis uses async job submission (`POST /api/analyze/jobs`, `maxDuration = 15`) and short status polling (`GET /api/analyze/jobs/[jobId]`, `maxDuration = 10`) so every serverless call stays well within Hobby limits while Hugging Face executes the full ensemble in the background.

Redeploy after updating any environment variable.

---

## 3. Hugging Face Space (ML Backend)

Configure **Settings → Variables & Secrets** on `Charleschtsoi/lunglens-backend`:

- `ENVIRONMENT=production`
- `REQUIRE_API_KEY=true`
- `API_KEY` — shared secret matching Vercel's `BACKEND_API_KEY`
- `ALLOWED_ORIGINS` — comma-separated production origins (e.g. `https://lung-lens-five.vercel.app`; never `*` in production)
- Model feature flags and `*_PATH` pointers to model weights under `/app/models/`

Deploy updates to both GitHub and Hugging Face:

```bash
# Frontend
git push origin main

# Backend (from lunglens-backend checkout)
git push origin main && git push hf main:main
```

---

## 4. Cloudflare Workers (Optional Alternative Host)

LungLens includes OpenNext configuration (`open-next.config.ts`, `wrangler.jsonc`) pinned to `@opennextjs/cloudflare` in `package.json`:

| Action | Command |
|--------|---------|
| Local preview | `cp .dev.vars.example .dev.vars && npm run preview:cloudflare` |
| Build Worker bundle | `npm run build:cloudflare` |
| Deploy Worker | `npm run deploy:cloudflare` |

Configure Worker secrets/variables in **Dashboard → Workers → lunglens → Settings → Variables**:
- `BACKEND_API_BASE_URL`
- `BACKEND_API_KEY`
- `NEXT_PUBLIC_API_URL` (optional)

> Note: `WARN Failed to set up cache for your project` is expected when no R2 bucket binding is configured; OpenNext uses its default in-memory cache.

---

## 5. Switching Between Local & Production Backends

### Localhost testing mode

In `.env.local`:

```env
BACKEND_API_BASE_URL=http://127.0.0.1:7861
BACKEND_API_KEY=test-key
```

Or override for a single run without editing `.env.local`:

```bash
BACKEND_API_BASE_URL=http://127.0.0.1:7861 \
BACKEND_API_KEY=test-key \
npm run dev -- -p 3006
```

### Production backend mode

In `.env.local`:

```env
BACKEND_API_BASE_URL=https://charleschtsoi-lunglens-backend.hf.space
BACKEND_API_KEY=<your-production-backend-key>
```

### Safe switch checklist

- Before local testing: verify the local FastAPI backend is listening on port `7861` (`GET /health`) and restart `npm run dev` after changing `.env.local`.
- Before pushing/deploying: verify `.env.local` is gitignored (`git status`), and never commit API keys.

---

## 6. Smoke Tests

### Backend health & inference (Hugging Face Space)

```bash
# 1. Health check (allow ~60s on cold start)
curl -fsS https://charleschtsoi-lunglens-backend.hf.space/healthz

# 2. Submit a synthetic sample scan directly to backend
curl -fsS -H "X-API-Key: <API_KEY>" \
  -X POST "https://charleschtsoi-lunglens-backend.hf.space/api/v1/analyze" \
  -F "image=@public/samples/sample-normal-cxr.jpg;type=image/jpeg" \
  -F 'questionnaire={}'
```

### Frontend BFF end-to-end check

1. Visit `https://lung-lens-five.vercel.app/upload` (or `http://localhost:3000/upload`).
2. Complete Step 1 (Doctor gate) and Step 2 (Educational acknowledgment).
3. On Step 3, click **Normal PA sample** or **Pneumonia-pattern sample** and click **Analyze Image**.
4. Confirm in browser DevTools → Network:
   - `POST /api/analyze/jobs` returns `{ job_id }`
   - `GET /api/analyze/jobs/{job_id}` polls until `status: "complete"`
   - Browser transitions to `/results` with findings, Grad-CAM tabs, provenance table, and `POST /api/generate-questions` insights.
