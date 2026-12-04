import { NextResponse } from "next/server";
import {
  BACKEND_JOB_SUBMIT_TIMEOUT_MS,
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

/** Hobby-safe: only submits job; inference runs on HF in background. */
export const maxDuration = 15;

export async function POST(req: Request) {
  const rateLimit = analyzeRateLimiter.check(extractClientIp(req));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many analysis requests. Please wait a moment and try again.",
        error_code: "invalid_request",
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
      backendEndpoint(base, "/api/v1/analyze/jobs"),
      {
        method: "POST",
        headers: apiKey ? { "X-API-Key": apiKey } : {},
        body: forward,
      },
      BACKEND_JOB_SUBMIT_TIMEOUT_MS,
    );

    const payload = await parseJsonBody(res);
    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: "Invalid response from backend API.",
          error_code: "backend_unavailable",
          retryable: true,
        },
        { status: res.ok ? 502 : res.status || 502 },
      );
    }

    return NextResponse.json(payload, { status: res.status });
  } catch (e) {
    const isAbort = e instanceof Error && e.name === "AbortError";
    return NextResponse.json(
      {
        success: false,
        error: isAbort ? "Backend job submit timed out." : "Network error contacting backend API.",
        error_code: isAbort ? "timeout" : "network_error",
        retryable: true,
      },
      { status: 502 },
    );
  }
}
