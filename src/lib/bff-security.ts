import type { AnalyzeErrorCode } from "@/types";

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;

export const ALLOWED_IMAGE_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
] as const);

export type AllowedImageMime = "image/jpeg" | "image/png" | "image/webp";

export type UploadValidationResult =
  | { ok: true; detectedMime: AllowedImageMime }
  | {
      ok: false;
      status: 400 | 413 | 415;
      error: string;
      errorCode: AnalyzeErrorCode;
    };

/**
 * Inspect leading file magic bytes to verify an uploaded image is JPEG, PNG, or WEBP.
 */
export function detectImageMimeFromMagicBytes(bytes: Uint8Array): AllowedImageMime | null {
  // JPEG: FF D8 FF
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return "image/jpeg";
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    bytes.length >= 8 &&
    bytes[0] === 0x89 &&
    bytes[1] === 0x50 &&
    bytes[2] === 0x4e &&
    bytes[3] === 0x47 &&
    bytes[4] === 0x0d &&
    bytes[5] === 0x0a &&
    bytes[6] === 0x1a &&
    bytes[7] === 0x0a
  ) {
    return "image/png";
  }

  // WEBP: RIFF....WEBP
  if (
    bytes.length >= 12 &&
    bytes[0] === 0x52 &&
    bytes[1] === 0x49 &&
    bytes[2] === 0x46 &&
    bytes[3] === 0x46 &&
    bytes[8] === 0x57 &&
    bytes[9] === 0x45 &&
    bytes[10] === 0x42 &&
    bytes[11] === 0x50
  ) {
    return "image/webp";
  }

  return null;
}

/**
 * Server-side image upload guardrail:
 * - Non-empty payload
 * - Size <= 10 MB
 * - Allowed MIME type (when provided)
 * - Valid JPEG / PNG / WEBP magic-byte signature
 */
export async function validateUploadedImage(file: File): Promise<UploadValidationResult> {
  if (file.size <= 0) {
    return {
      ok: false,
      status: 400,
      error: "Uploaded image file is empty.",
      errorCode: "invalid_request",
    };
  }

  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      ok: false,
      status: 413,
      error: "Uploaded file is too large. Maximum supported size is 10 MB.",
      errorCode: "payload_too_large",
    };
  }

  const declaredMime = file.type.trim().toLowerCase();
  if (declaredMime && !ALLOWED_IMAGE_MIME_TYPES.has(declaredMime as AllowedImageMime)) {
    return {
      ok: false,
      status: 415,
      error: "Unsupported file type. Please upload JPEG, PNG, or WEBP.",
      errorCode: "unsupported_file_type",
    };
  }

  const headerBuf = await file.slice(0, 16).arrayBuffer();
  const detectedMime = detectImageMimeFromMagicBytes(new Uint8Array(headerBuf));
  if (!detectedMime) {
    return {
      ok: false,
      status: 415,
      error: "Invalid image file signature. Please upload a valid JPEG, PNG, or WEBP image.",
      errorCode: "unsupported_file_type",
    };
  }

  return { ok: true, detectedMime };
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

export interface SlidingWindowRateLimiter {
  check(key: string, nowMs?: number): RateLimitDecision;
  reset(): void;
}

export function createSlidingWindowRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxTrackedKeys?: number;
}): SlidingWindowRateLimiter {
  const { maxRequests, windowMs, maxTrackedKeys = 5_000 } = options;
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, nowMs: number = Date.now()): RateLimitDecision {
      const cutoff = nowMs - windowMs;
      const existing = buckets.get(key) ?? [];
      const recent = existing.filter((ts) => ts > cutoff);

      if (recent.length >= maxRequests) {
        const oldest = recent[0] ?? nowMs;
        const retryAfterMs = Math.max(1_000, oldest + windowMs - nowMs);
        buckets.set(key, recent);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1_000),
        };
      }

      recent.push(nowMs);
      if (buckets.size >= maxTrackedKeys && !buckets.has(key)) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }
      buckets.set(key, recent);

      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - recent.length),
        retryAfterSeconds: 0,
      };
    },
    reset() {
      buckets.clear();
    },
  };
}

export function extractClientIp(req: Request): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) {
    const first = xff.split(",")[0]?.trim();
    if (first) return first;
  }
  const cfIp = req.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "unknown";
}

/** 20 requests / 5 minutes per IP for image analysis & prediction routes. */
export const analyzeRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: 20,
  windowMs: 5 * 60 * 1_000,
});

/** 15 requests / 5 minutes per IP for Gemini BYOK probe route. */
export const geminiProbeRateLimiter = createSlidingWindowRateLimiter({
  maxRequests: 15,
  windowMs: 5 * 60 * 1_000,
});
