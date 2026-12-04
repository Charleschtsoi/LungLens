import { describe, expect, it } from "vitest";
import {
  MAX_UPLOAD_BYTES,
  createSlidingWindowRateLimiter,
  detectImageMimeFromMagicBytes,
  extractClientIp,
  validateUploadedImage,
} from "@/lib/bff-security";
import {
  generateQuestionsRequestSchema,
  jobIdSchema,
  validateOptionalQuestionnaireField,
} from "@/lib/bff-schemas";

const JPEG_BYTES = new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46]);
const PNG_BYTES = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00]);
const WEBP_BYTES = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
]);

describe("bff-security: magic bytes & upload validation", () => {
  it("detects JPEG, PNG, and WEBP magic bytes and rejects non-images", () => {
    expect(detectImageMimeFromMagicBytes(JPEG_BYTES)).toBe("image/jpeg");
    expect(detectImageMimeFromMagicBytes(PNG_BYTES)).toBe("image/png");
    expect(detectImageMimeFromMagicBytes(WEBP_BYTES)).toBe("image/webp");
    expect(detectImageMimeFromMagicBytes(new Uint8Array([0x25, 0x50, 0x44, 0x46]))).toBeNull(); // %PDF
  });

  it("accepts valid JPEG, PNG, and WEBP uploads", async () => {
    const jpegFile = new File([JPEG_BYTES], "scan.jpg", { type: "image/jpeg" });
    const pngFile = new File([PNG_BYTES], "scan.png", { type: "image/png" });
    const webpFile = new File([WEBP_BYTES], "scan.webp", { type: "image/webp" });

    expect(await validateUploadedImage(jpegFile)).toEqual({ ok: true, detectedMime: "image/jpeg" });
    expect(await validateUploadedImage(pngFile)).toEqual({ ok: true, detectedMime: "image/png" });
    expect(await validateUploadedImage(webpFile)).toEqual({ ok: true, detectedMime: "image/webp" });
  });

  it("rejects empty files, oversized files, disallowed MIME types, and spoofed magic bytes", async () => {
    const empty = new File([], "empty.jpg", { type: "image/jpeg" });
    const emptyRes = await validateUploadedImage(empty);
    expect(emptyRes.ok).toBe(false);
    if (!emptyRes.ok) expect(emptyRes.status).toBe(400);

    const oversized = new File([new Uint8Array(MAX_UPLOAD_BYTES + 1)], "huge.jpg", {
      type: "image/jpeg",
    });
    const sizeRes = await validateUploadedImage(oversized);
    expect(sizeRes.ok).toBe(false);
    if (!sizeRes.ok) {
      expect(sizeRes.status).toBe(413);
      expect(sizeRes.errorCode).toBe("payload_too_large");
    }

    const pdf = new File([new Uint8Array([0x25, 0x50, 0x44, 0x46])], "doc.pdf", {
      type: "application/pdf",
    });
    const mimeRes = await validateUploadedImage(pdf);
    expect(mimeRes.ok).toBe(false);
    if (!mimeRes.ok) expect(mimeRes.status).toBe(415);

    const spoofed = new File([new TextEncoder().encode("<svg></svg>")], "evil.jpg", {
      type: "image/jpeg",
    });
    const spoofRes = await validateUploadedImage(spoofed);
    expect(spoofRes.ok).toBe(false);
    if (!spoofRes.ok) {
      expect(spoofRes.status).toBe(415);
      expect(spoofRes.errorCode).toBe("unsupported_file_type");
    }
  });
});

describe("bff-security: sliding-window rate limiter & IP extraction", () => {
  it("enforces maxRequests within the sliding window and recovers after windowMs", () => {
    const limiter = createSlidingWindowRateLimiter({ maxRequests: 2, windowMs: 10_000 });

    expect(limiter.check("1.2.3.4", 1_000)).toEqual({
      allowed: true,
      remaining: 1,
      retryAfterSeconds: 0,
    });
    expect(limiter.check("1.2.3.4", 2_000)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = limiter.check("1.2.3.4", 3_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBe(8);

    // Different IP is independent
    expect(limiter.check("5.6.7.8", 3_000).allowed).toBe(true);

    // After first request expires (> 11_000ms), IP is allowed again
    expect(limiter.check("1.2.3.4", 11_001).allowed).toBe(true);
  });

  it("extracts client IP from forwarded headers with fallback", () => {
    const req1 = new Request("http://localhost/api/analyze", {
      headers: { "x-forwarded-for": "203.0.113.9, 10.0.0.1" },
    });
    expect(extractClientIp(req1)).toBe("203.0.113.9");

    const req2 = new Request("http://localhost/api/analyze", {
      headers: { "cf-connecting-ip": "198.51.100.4" },
    });
    expect(extractClientIp(req2)).toBe("198.51.100.4");

    const req3 = new Request("http://localhost/api/analyze");
    expect(extractClientIp(req3)).toBe("unknown");
  });
});

describe("bff-schemas: Zod validation", () => {
  it("validates jobId path parameters strictly", () => {
    expect(jobIdSchema.safeParse("job_123-ABC").success).toBe(true);
    expect(jobIdSchema.safeParse("../admin").success).toBe(false);
    expect(jobIdSchema.safeParse("job id with spaces").success).toBe(false);
    expect(jobIdSchema.safeParse("").success).toBe(false);
  });

  it("validates POST /api/generate-questions request bodies", () => {
    const valid = generateQuestionsRequestSchema.safeParse({
      high_attention_findings: ["Pneumonia", "Lung Opacity"],
      locale: "en",
      scan_summary: "Model 1: Pneumonia-Bacteria",
    });
    expect(valid.success).toBe(true);

    expect(
      generateQuestionsRequestSchema.safeParse({ high_attention_findings: [] }).success,
    ).toBe(false);
    expect(
      generateQuestionsRequestSchema.safeParse({ high_attention_findings: "Pneumonia" }).success,
    ).toBe(false);
  });

  it("validates optional questionnaire JSON objects", () => {
    expect(validateOptionalQuestionnaireField(null)).toEqual({ ok: true, serialized: null });
    expect(validateOptionalQuestionnaireField("   ")).toEqual({ ok: true, serialized: null });

    const validObj = validateOptionalQuestionnaireField(
      JSON.stringify({
        age: 54,
        fever: true,
        coughDurationDays: 7,
        smoking: "former",
        breathingDifficulty: "mild",
      }),
    );
    expect(validObj.ok).toBe(true);

    expect(validateOptionalQuestionnaireField("{not-json").ok).toBe(false);
    expect(validateOptionalQuestionnaireField("[]").ok).toBe(false);
    expect(
      validateOptionalQuestionnaireField(JSON.stringify({ smoking: "invalid-enum" })).ok,
    ).toBe(false);
  });
});
