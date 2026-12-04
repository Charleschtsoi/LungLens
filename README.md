# LungLens

[![CI](https://github.com/Charleschtsoi/LungLens/actions/workflows/ci.yml/badge.svg)](https://github.com/Charleschtsoi/LungLens/actions/workflows/ci.yml)
![Next.js 15.5](https://img.shields.io/badge/Next.js-15.5-000000?logo=nextdotjs&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss&logoColor=white)
![Vitest](https://img.shields.io/badge/Vitest-3.x-6E9F18?logo=vitest&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-E2E-2EAD33?logo=playwright&logoColor=white)
![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)

**LungLens** is an educational chest X-ray companion built with **Next.js 15.5 (App Router)**. It helps patients and learners understand chest X-ray terminology, inspect AI attention heatmaps (Grad-CAM), review multi-model provenance, and prepare informed questions for their clinicians.

> **Important:** LungLens is strictly for educational and research purposes. It is **not** a medical diagnostic device and does not replace a licensed clinician or radiologist.

---

## Live Links & Repositories

| Role | GitHub | Live |
|------|--------|------|
| **Frontend (Next.js 15.5 BFF)** | [Charleschtsoi/LungLens](https://github.com/Charleschtsoi/LungLens) (`main`) | [lung-lens-five.vercel.app](https://lung-lens-five.vercel.app) |
| **Backend (Multi-Model ML API)** | [Charleschtsoi/lunglens-backend](https://github.com/Charleschtsoi/lunglens-backend) (`main`) | [charleschtsoi-lunglens-backend.hf.space](https://charleschtsoi-lunglens-backend.hf.space) |
| **HF Space Admin** | — | [huggingface.co/spaces/Charleschtsoi/lunglens-backend](https://huggingface.co/spaces/Charleschtsoi/lunglens-backend) |

The `backend/` folder in this repository is a lightweight FastAPI sample (health check, Gemini BYOK probe, and educational questions). Full multi-model chest X-ray inference lives in [`Charleschtsoi/lunglens-backend`](https://github.com/Charleschtsoi/lunglens-backend).

---

## UI Preview

| Results Dashboard & Attention Overlay | Clinical Questionnaire | AI Clinical Advisor |
|---|---|---|
| ![Results Dashboard](public/result-page-ui.jpeg) | ![Clinical Questionnaire](public/clinical-questionnaire-ui.png) | ![AI Clinical Advisor](public/ai-clinical-advisor-ui.png) |

---

## Architecture Overview

```mermaid
flowchart LR
    U[Browser Client<br/>Next.js 15.5 React UI] -->|1. Warm-up GET /api/health| BFF
    U -->|2. Upload / 1-Click Sample<br/>POST /api/analyze/jobs| BFF[Next.js BFF Route Handlers<br/>Rate Limit + Magic Bytes + Zod]
    U -->|3. Poll GET /api/analyze/jobs/:id| BFF
    U -->|4. Insights POST /api/generate-questions| BFF

    BFF -->|X-API-Key<br/>Async Job Submit & Poll| HF[FastAPI ML Backend<br/>Hugging Face Space]

    subgraph Pipeline [6-Model Ensemble]
        M1[Model 1: ResNet-50]
        M2[Model 2: ResNet-152V2]
        M3[Model 3: DenseNet-121 + Grad-CAM]
        M4[Model 4: Swin-T]
        M5[Model 5: DenseNet-121 H5]
        M6[Model 6: Tabular COPD NN]
    end

    HF --> Pipeline
    HF -->|Optional BYOK<br/>x-goog-api-key header| G[Gemini API]
```

- **BFF + Async Polling**: Keeps `BACKEND_API_KEY` server-only, validates uploads (magic bytes, MIME, ≤ 10 MB) and JSON payloads (Zod), enforces per-IP sliding-window rate limits, and avoids Vercel Hobby serverless timeouts during 6-model CPU inference.
- **Provenance Transparency**: Every section on `/results` displays whether it came from a live neural `model`, `rule`, `llm`, or `static` educational source.
- **Trilingual i18n**: Full support for English (`en`), Traditional Chinese (`zh-Hant`), and Simplified Chinese (`zh-Hans`).

Read the full deep dive in [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md), [`docs/BACKEND_MODELS.md`](docs/BACKEND_MODELS.md), and [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md).

---

## Try the 1-Click Sample Demo

No chest X-ray image on hand?

1. Open `/upload` (locally at [http://localhost:3000/upload](http://localhost:3000/upload) or live at [lung-lens-five.vercel.app/upload](https://lung-lens-five.vercel.app/upload)).
2. Complete Step 1 (Doctor review gate) and Step 2 (Educational notice acknowledgment).
3. In Step 3, under **Try a synthetic sample scan**, click either:
   - **Normal PA sample** (`public/samples/sample-normal-cxr.jpg`)
   - **Pneumonia-pattern sample** (`public/samples/sample-pneumonia-cxr.jpg`)
4. Click **Analyze Image** to walk through the full async job pipeline and results dashboard.

Both sample images are lightweight (~55 KB, 640px), synthetic, de-identified PA chest X-rays created solely for demonstration and testing.

---

## Tech Stack

- **Framework**: Next.js 15.5 (App Router), React 18, TypeScript 5.6
- **Styling & UI**: Tailwind CSS 3.4, Radix UI primitives, Framer Motion, Lucide icons, Recharts
- **State & Validation**: Zustand 5, Zod, `react-dropzone`, `jspdf`
- **Testing & CI**: Vitest 3 (unit tests), Playwright (E2E tests), GitHub Actions CI
- **Backend Sample**: FastAPI, Pydantic, `httpx` (async HTTP client)

---

## Quick Start

### Prerequisites

- Node.js 20+ and npm 10+
- Optional (for local sample backend): Python 3.10+

### 1. Install & configure

```bash
npm install
cp .env.example .env.local
```

Set server-only backend variables in `.env.local`:

```env
BACKEND_API_BASE_URL=https://charleschtsoi-lunglens-backend.hf.space
BACKEND_API_KEY=<your-backend-api-key>
```

### 2. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### 3. Optional: Run the lightweight local FastAPI sample

```bash
cd backend
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --host 0.0.0.0 --port 7861
```

Then set `BACKEND_API_BASE_URL=http://127.0.0.1:7861` in `.env.local` and restart `npm run dev`.

---

## Testing & Quality Checks

```bash
# TypeScript type-check
npm run typecheck

# ESLint
npm run lint

# Vitest unit tests (BFF normalization, findings, provenance, security & Zod schemas)
npm test

# Watch mode during development
npm run test:watch

# Playwright E2E test (upload flow -> 1-click sample -> mocked async polling -> /results)
npm run test:e2e

# Python sample backend syntax check
python3 -m py_compile backend/main.py

# Production build (Vercel-compatible)
VERCEL=1 npm run build
```

---

## Deployment

See [`docs/DEPLOYMENT.md`](docs/DEPLOYMENT.md) for complete setup instructions covering:
- **Vercel** (primary production host, Hobby-safe async polling)
- **Hugging Face Spaces** (`Charleschtsoi/lunglens-backend`)
- **Cloudflare Workers** (`@opennextjs/cloudflare`, `npm run build:cloudflare` / `npm run deploy:cloudflare`)
- **Local vs. Production env switching** and `curl` smoke tests

---

## License & Disclaimer

- Licensed under the **MIT License** — see [`LICENSE`](LICENSE) (Copyright © 2026 Chung Him TSOI).
- **Medical Disclaimer**: Educational and research use only. Not a substitute for professional medical advice, diagnosis, or treatment.
