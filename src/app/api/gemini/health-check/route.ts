import { NextResponse } from "next/server";
import {
  BACKEND_GEMINI_PROBE_TIMEOUT_MS,
  backendApiKey,
  backendBaseUrl,
  backendEndpoint,
  fetchBackendWithTimeout,
  parseJsonBody,
} from "@/lib/backend-bff-server";
import { extractClientIp, geminiProbeRateLimiter } from "@/lib/bff-security";

export const maxDuration = 30;

/**
 * Proxies `POST /api/v1/gemini/health-check` (multipart `gemini_api_key`) to the Python backend.
 * Does not log the key; forwards the same field name as analyze BYOK.
 */
export async function POST(req: Request) {
  const rateLimit = geminiProbeRateLimiter.check(extractClientIp(req));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many Gemini key checks. Please wait a moment and try again.",
        error_code: "invalid_request",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      },
    );
  }

  const base = backendBaseUrl();
  const apiKey = backendApiKey();

  if (!base) {
    return NextResponse.json(
      {
        ok: false,
        error: "BACKEND_API_BASE_URL is not configured.",
        error_code: "backend_unavailable",
      },
      { status: 500 },
    );
  }

  try {
    const incoming = await req.formData();
    const raw = incoming.get("gemini_api_key");
    const geminiKey = typeof raw === "string" ? raw : "";

    const forward = new FormData();
    forward.append("gemini_api_key", geminiKey);

    const res = await fetchBackendWithTimeout(
      backendEndpoint(base, "/api/v1/gemini/health-check"),
      {
        method: "POST",
        headers: apiKey ? { "X-API-Key": apiKey } : {},
        body: forward,
      },
      BACKEND_GEMINI_PROBE_TIMEOUT_MS,
    );

    const payload = await parseJsonBody(res);
    if (!payload) {
      return NextResponse.json(
        {
          ok: false,
          error: "Invalid response from backend API.",
          error_code: "backend_unavailable",
        },
        { status: res.ok ? 502 : res.status || 502 },
      );
    }

    return NextResponse.json(payload, { status: res.status });
  } catch (e) {
    console.error("[LungLens /api/gemini/health-check proxy] Network or unexpected error", e, {
      backendBase: base,
    });
    const isAbort = e instanceof Error && e.name === "AbortError";
    return NextResponse.json(
      {
        ok: false,
        error: isAbort ? "Gemini health check timed out." : "Network error contacting backend API.",
        error_code: isAbort ? "timeout" : "network_error",
      },
      { status: 502 },
    );
  }
}
