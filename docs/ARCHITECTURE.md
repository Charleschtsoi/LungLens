# LungLens Architecture

LungLens is an educational chest X-ray companion built with **Next.js 15.5 (App Router)** as a Backend-for-Frontend (BFF) over a multi-model Python/FastAPI ML service hosted on **Hugging Face Spaces** ([`Charleschtsoi/lunglens-backend`](https://github.com/Charleschtsoi/lunglens-backend)).

> **Non-diagnostic boundary:** LungLens is strictly an educational and research tool. It does not perform clinical diagnosis, store uploaded medical images, or replace qualified clinicians.

---

## 1. BFF + Async Job Polling Rationale

Running a 5-vision-model + 1-tabular-model chest X-ray ensemble on Hugging Face `cpu-basic` takes **30–180+ seconds**, especially after a cold start. Calling the ML backend directly from the browser or blocking inside a single serverless HTTP request introduces two major failure modes:

1. **Secret exposure & CORS fragility**: Browser clients cannot safely hold `BACKEND_API_KEY` (`X-API-Key`).
2. **Serverless execution timeouts**: Vercel Hobby functions time out quickly (~10–15s on typical requests, capped below multi-minute CPU inference).

### How LungLens solves this

```mermaid
sequenceDiagram
    participant Browser
    participant BFF as Next.js BFF (/api/*)
    participant HF as FastAPI ML Backend (HF Space)

    Browser->>BFF: GET /api/health (silent warm-up on mount)
    BFF->>HF: GET /health (60s timeout)

    Browser->>BFF: POST /api/analyze/jobs (multipart image + optional questionnaire)
    Note over BFF: Rate limit + magic-byte / MIME / 10MB validation + Zod
    BFF->>HF: POST /api/v1/analyze/jobs + X-API-Key (15s timeout)
    HF-->>BFF: 202 { job_id, status: "queued" }
    BFF-->>Browser: { job_id, status: "queued" }

    loop Every 2.5s (up to 300s)
        Browser->>BFF: GET /api/analyze/jobs/:jobId
        Note over BFF: Zod jobId validation (^[a-zA-Z0-9_-]+$)
        BFF->>HF: GET /api/v1/analyze/jobs/:jobId + X-API-Key (10s timeout)
        HF-->>BFF: { status: "running" | "complete", result? }
        Note over BFF: When complete, normalizeSuccessPayload() coerces<br/>legacy/variant model keys & predictions
        BFF-->>Browser: Normalized AnalyzeSuccessResponse
    end

    Browser->>BFF: POST /api/generate-questions (Zod validated JSON)
    BFF->>HF: POST /api/v1/generate-questions + X-API-Key (25s timeout)
    HF-->>BFF: Educational insights (LLM or deterministic rules)
    BFF-->>Browser: Insights JSON
```

- Every Vercel BFF route stays short-lived (`maxDuration = 10` to `15` for submit/poll, `60` for `/api/health` and `/api/predict/densenet`, with a legacy sync proxy at `/api/analyze`).
- **`src/lib/analyze-bff-normalize.ts`** acts as an anti-corruption layer: it coerces snake/hyphen class labels (`Pneumonia_Bacteria` → `Pneumonia-Bacteria`, `Lung_Opacity` → `Lung Opacity`), normalizes 0–100 confidences to 0–1, maps legacy keys (`stage1`–`stage4`, `model6_vision_h5`, `copd_screening`), and guarantees `predictions`, `gradcam`, and `provenance` always satisfy the frontend contract.

---

## 2. Six-Model Pipeline Overview

Full payload contracts are documented in [`docs/BACKEND_MODELS.md`](./BACKEND_MODELS.md). At a high level:

| Slot | Architecture | Input | Role in UI |
|------|--------------|-------|------------|
| **Model 1** | PyTorch **ResNet-50** | Chest X-ray | Primary 3-class screen (`Normal`, `Pneumonia-Bacteria`, `Pneumonia-Virus`) + Grad-CAM |
| **Model 2** | Keras **ResNet-152V2** | Chest X-ray | 3-class visual cross-check (`Normal`, `Viral Pneumonia`, `Lung Opacity`) |
| **Model 3** | PyTorch **DenseNet-121** | Chest X-ray | `COVID-19` / `Normal` / `Pneumonia` + Grad-CAM & aligned 224×224 center-crop preview |
| **Model 4 (vision)** | **Swin-T** (`model4_swint`) | Chest X-ray | 6-class Vision Transformer classifier |
| **Model 5** | Keras **DenseNet-121 H5** (`model5_densenet`) | Chest X-ray | Expansion multi-class ensemble classifier |
| **Model 6** | **Tabular Neural Network** (`model6`) | Questionnaire | Chronic Lung Risk (COPD) probability (`P(High COPD Risk)`), displayed under **Clinical Patient Assessment** |

Additional pipeline outputs:
- **Gate (`gate`)**: `early_stop` vs `continue` (determines whether the optional clinical questionnaire step is triggered).
- **Clinical Risk (`clinical_risk`)**: Rule-based severity summary from questionnaire symptoms.
- **Report Synthesis (`model4`) & Optional BYOK Gemini (`llm_evaluation`)**: Plain-language educational commentary and doctor-visit questions, always labeled with a provenance badge (`model`, `rule`, `llm`, or `static`).

---

## 3. Privacy & Security Design

- **Zero persistent image storage**: Uploaded X-rays are held in browser memory (`URL.createObjectURL`), proxied in-memory through the BFF to the ML backend for inference, and never written to a database or object store.
- **Server-only backend credentials**: `BACKEND_API_BASE_URL` and `BACKEND_API_KEY` are read exclusively on the server (`src/lib/backend-bff-server.ts`) and never exposed via `NEXT_PUBLIC_*`.
- **Upload validation (`src/lib/bff-security.ts`)**: Every image upload is verified server-side for non-empty payload, ≤ 10 MB size cap, allowlisted MIME type (`image/jpeg`, `image/png`, `image/webp`), and **magic-byte signature verification** (JPEG `FF D8 FF`, PNG `89 50 4E 47 0D 0A 1A 0A`, WEBP `RIFF....WEBP`).
- **Schema validation (`src/lib/bff-schemas.ts`)**: Zod schemas validate `POST /api/generate-questions` payloads, `jobId` path parameters (`^[a-zA-Z0-9_-]+$`), and optional `questionnaire` JSON objects before forwarding.
- **Sliding-window rate limiting**: Per-IP in-memory sliding-window limiters protect analysis routes (20 req / 5 min) and Gemini key probes (15 req / 5 min), returning HTTP `429` with `Retry-After`.
- **Session-scoped BYOK key (`src/lib/gemini-client-storage.ts`)**: Optional user-supplied Gemini API keys are stored only in `sessionStorage` (cleared when the tab closes, migrating/removing any legacy `localStorage` entry) and passed to Google's API via the `x-goog-api-key` HTTP header rather than query parameters.
- **Baseline HTTP security headers (`next.config.mjs`)**: Sets Content-Security-Policy (restricting scripts/connections/images/fonts), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and `Permissions-Policy`.

---

## 4. Folder Structure

```text
├── backend/                     # Lightweight FastAPI sample (health, Gemini probe, questions)
├── docs/
│   ├── ARCHITECTURE.md          # System architecture, BFF rationale, security & layout
│   ├── BACKEND_MODELS.md        # Detailed ML payload contract
│   └── DEPLOYMENT.md            # Vercel, HF Space, Cloudflare Workers & env switching
├── e2e/                         # Playwright end-to-end specs
├── public/
│   ├── samples/                 # Synthetic, de-identified sample PA chest X-rays for 1-click demo
│   └── *.png / *.jpeg           # UI screenshots referenced in README
└── src/
    ├── app/
    │   ├── api/                 # Next.js BFF Route Handlers (analyze/jobs, health, predict, gemini, questions)
    │   ├── results/             # Results dashboard page (thin composition layer)
    │   ├── upload/              # 4-step guided upload & questionnaire workflow
    │   ├── error.tsx            # Route-level error boundary
    │   └── not-found.tsx        # Custom 404 page
    ├── components/
    │   ├── results/             # Findings, attention maps, pipeline summary, provenance table
    │   ├── upload/              # Dropzone + 1-click sample demo, doctor gate, questionnaire
    │   ├── shared/              # Navbar, footer, disclaimer, language switcher, warmup
    │   └── ui/                  # Radix-based design system primitives
    ├── hooks/                   # i18n, results session/insights, PDF export hooks
    ├── lib/                     # BFF security, Zod schemas, payload normalizer, view models, unit tests
    ├── locales/                 # Split locale dictionaries (en, zh-Hant, zh-Hans)
    ├── store/                   # Zustand state (upload flow, analysis, locale)
    └── types/                   # Shared TypeScript API contracts
```
