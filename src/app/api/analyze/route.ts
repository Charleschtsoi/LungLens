import { NextResponse } from "next/server";
import { normalizeSuccessPayload } from "@/lib/analyze-bff-normalize";
import {
  BACKEND_ANALYZE_TIMEOUT_MS,
  backendApiKey,
  backendBaseUrl,
  backendEndpoint,
  fetchBackendWithTimeout,
  parseJsonBody,
} from "@/lib/backend-bff-server";
import { validateOptionalQuestionnaireField } from "@/lib/bff-schemas";
import {
  analyzeRateLimiter,
  extractClientIp,
  validateUploadedImage,
} from "@/lib/bff-security";

/** Legacy sync proxy; primary flow uses `/api/analyze/jobs` polling. */
export const maxDuration = 300;

/**
 * Proxies multipart `POST /api/v1/analyze` to the Python backend.
 * Applies per-IP rate limiting, server-side image magic-byte/size validation,
 * and optional questionnaire JSON object validation before forwarding.
 */
export async function POST(req: Request) {
  const rateLimit = analyzeRateLimiter.check(extractClientIp(req));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many analysis requests. Please wait a moment and try again.",
        error_code: "invalid_request",
        stage: "pipeline",
        retryable: true,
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
        success: false,
        error: "BACKEND_API_BASE_URL is not configured.",
        error_code: "backend_unavailable",
        stage: "pipeline",
        retryable: false,
      },
      { status: 500 },
    );
  }

  try {
    const incoming = await req.formData();
    const image = incoming.get("image");
    const questionnaire = incoming.get("questionnaire");

    if (!(image instanceof File)) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing image file.",
          error_code: "missing_image",
          stage: "pipeline",
          retryable: false,
        },
        { status: 400 },
      );
    }

    const imageCheck = await validateUploadedImage(image);
    if (!imageCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          error: imageCheck.error,
          error_code: imageCheck.errorCode,
          stage: "pipeline",
          retryable: false,
        },
        { status: imageCheck.status },
      );
    }

    const questionnaireCheck = validateOptionalQuestionnaireField(questionnaire);
    if (!questionnaireCheck.ok) {
      return NextResponse.json(
        {
          success: false,
          error: questionnaireCheck.error,
          error_code: "invalid_request",
          stage: "pipeline",
          retryable: false,
        },
        { status: 400 },
      );
    }

    const forward = new FormData();
    forward.append("image", image, image.name);
    if (questionnaireCheck.serialized) {
      forward.append("questionnaire", questionnaireCheck.serialized);
    }
    const geminiKey = incoming.get("gemini_api_key");
    if (typeof geminiKey === "string" && geminiKey.trim()) {
      forward.append("gemini_api_key", geminiKey.trim());
    }

    const res = await fetchBackendWithTimeout(
      backendEndpoint(base, "/api/v1/analyze"),
      {
        method: "POST",
        headers: apiKey ? { "X-API-Key": apiKey } : {},
        body: forward,
      },
      BACKEND_ANALYZE_TIMEOUT_MS,
    );
    const payload = await parseJsonBody(res);

    if (!payload) {
      console.error("[LungLens /api/analyze proxy] Backend returned empty or invalid JSON", {
        status: res.status,
        backendBase: base,
        path: "/api/v1/analyze",
      });
      const fallback = res.ok
        ? {
            success: false,
            error: "Invalid response from backend API.",
            error_code: "backend_unavailable",
            stage: "pipeline",
            retryable: true,
          }
        : {
            success: false,
            error: `Backend request failed (${res.status}).`,
            error_code: res.status >= 500 ? "backend_unavailable" : "invalid_request",
            stage: "pipeline",
            retryable: res.status >= 500,
          };
      return NextResponse.json(fallback, { status: res.status || 502 });
    }

    if (res.ok) {
      const normalized = normalizeSuccessPayload(payload);
      if (!normalized) {
        console.error(
          "[LungLens /api/analyze proxy] Response failed normalization (e.g. missing heatmap). Check backend shape vs route.ts.",
          { backendBase: base },
        );
        return NextResponse.json(
          { success: false, error: "Invalid response from backend API." },
          { status: 502 },
        );
      }
      return NextResponse.json(normalized, { status: res.status });
    }
    console.error("[LungLens /api/analyze proxy] Backend error response", {
      status: res.status,
      backendBase: base,
      bodyKeys: Object.keys(payload),
    });
    return NextResponse.json(payload, { status: res.status });
  } catch (e) {
    console.error("[LungLens /api/analyze proxy] Network or unexpected error", e, {
      backendBase: base,
    });
    const isAbort = e instanceof Error && e.name === "AbortError";
    return NextResponse.json(
      {
        success: false,
        error: isAbort
          ? "Backend request timed out."
          : "Network error contacting backend API.",
        error_code: isAbort ? "timeout" : "network_error",
        stage: "pipeline",
        retryable: true,
      },
      { status: 502 },
    );
  }
}
