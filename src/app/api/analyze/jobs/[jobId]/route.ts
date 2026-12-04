import { NextResponse } from "next/server";
import {
  BACKEND_JOB_POLL_TIMEOUT_MS,
  backendApiKey,
  backendBaseUrl,
  backendEndpoint,
  fetchBackendWithTimeout,
  isRecord,
  parseJsonBody,
} from "@/lib/backend-bff-server";
import { normalizeSuccessPayload } from "@/lib/analyze-bff-normalize";
import { jobIdSchema } from "@/lib/bff-schemas";

/** Hobby-safe: each poll is a short GET. */
export const maxDuration = 10;

export async function GET(
  _req: Request,
  context: { params: Promise<{ jobId: string }> },
) {
  const base = backendBaseUrl();
  const apiKey = backendApiKey();
  const { jobId: rawJobId } = await context.params;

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

  const parsedJobId = jobIdSchema.safeParse(rawJobId);
  if (!parsedJobId.success) {
    return NextResponse.json(
      {
        success: false,
        error: parsedJobId.error.issues[0]?.message ?? "Invalid job id.",
        error_code: "invalid_request",
      },
      { status: 400 },
    );
  }
  const jobId = parsedJobId.data;

  try {
    const res = await fetchBackendWithTimeout(
      backendEndpoint(base, `/api/v1/analyze/jobs/${encodeURIComponent(jobId)}`),
      {
        method: "GET",
        headers: apiKey ? { "X-API-Key": apiKey } : {},
      },
      BACKEND_JOB_POLL_TIMEOUT_MS,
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

    if (payload.status === "complete" && isRecord(payload.result)) {
      const normalized = normalizeSuccessPayload(payload.result);
      if (!normalized) {
        return NextResponse.json(
          {
            job_id: jobId,
            status: "failed",
            error: "Invalid response from backend API.",
            error_code: "backend_unavailable",
            retryable: true,
          },
          { status: 502 },
        );
      }
      return NextResponse.json(
        {
          job_id: jobId,
          status: "complete",
          result: normalized,
        },
        { status: 200 },
      );
    }

    return NextResponse.json(payload, { status: res.status });
  } catch (e) {
    const isAbort = e instanceof Error && e.name === "AbortError";
    return NextResponse.json(
      {
        success: false,
        error: isAbort ? "Backend job poll timed out." : "Network error contacting backend API.",
        error_code: isAbort ? "timeout" : "network_error",
        retryable: true,
      },
      { status: 502 },
    );
  }
}
