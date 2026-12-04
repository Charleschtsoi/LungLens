import { NextResponse } from "next/server";
import {
  BACKEND_DENSENET_TIMEOUT_MS,
  backendApiKey,
  backendBaseUrl,
  backendEndpoint,
  fetchBackendWithTimeout,
  parseJsonBody,
} from "@/lib/backend-bff-server";
import {
  analyzeRateLimiter,
  extractClientIp,
  validateUploadedImage,
} from "@/lib/bff-security";

export const maxDuration = 60;

/**
 * Proxies multipart image to backend POST /predict/densenet.
 * Accepts FormData key `file` (or `image`) and validates size/MIME/magic bytes.
 */
export async function POST(req: Request) {
  const rateLimit = analyzeRateLimiter.check(extractClientIp(req));
  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        success: false,
        error: "Too many prediction requests. Please wait a moment and try again.",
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
      },
      { status: 500 },
    );
  }

  try {
    const incoming = await req.formData();
    const image = incoming.get("file") ?? incoming.get("image");

    if (!(image instanceof File)) {
      return NextResponse.json(
        { success: false, error: "Missing image file." },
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
        },
        { status: imageCheck.status },
      );
    }

    const forward = new FormData();
    forward.append("file", image, image.name);

    const res = await fetchBackendWithTimeout(
      backendEndpoint(base, "/predict/densenet"),
      {
        method: "POST",
        headers: apiKey ? { "X-API-Key": apiKey } : {},
        body: forward,
      },
      BACKEND_DENSENET_TIMEOUT_MS,
    );

    const payload = await parseJsonBody(res);

    if (!payload) {
      return NextResponse.json(
        {
          success: false,
          error: res.ok ? "Invalid response from backend." : `Backend request failed (${res.status}).`,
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
        error: isAbort ? "Backend request timed out." : "Network error contacting backend.",
      },
      { status: isAbort ? 504 : 502 },
    );
  }
}
