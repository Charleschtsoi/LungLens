import { NextResponse } from "next/server";
import {
  BACKEND_QUESTIONS_TIMEOUT_MS,
  backendApiKey,
  backendBaseUrl,
  backendEndpoint,
  fetchBackendWithTimeout,
  parseJsonBody,
} from "@/lib/backend-bff-server";
import { generateQuestionsRequestSchema } from "@/lib/bff-schemas";

export const maxDuration = 30;

export async function POST(req: Request) {
  const base = backendBaseUrl();
  const apiKey = backendApiKey();

  if (!base) {
    return NextResponse.json(
      {
        status: "failed",
        educational_insights: [],
        error: "BACKEND_API_BASE_URL is not configured.",
      },
      { status: 500 },
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return NextResponse.json(
      {
        status: "failed",
        educational_insights: [],
        error: "Invalid JSON body.",
      },
      { status: 400 },
    );
  }

  const parsed = generateQuestionsRequestSchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      {
        status: "failed",
        educational_insights: [],
        error: parsed.error.issues[0]?.message ?? "Invalid request payload.",
      },
      { status: 400 },
    );
  }

  try {
    const res = await fetchBackendWithTimeout(
      backendEndpoint(base, "/api/v1/generate-questions"),
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(apiKey ? { "X-API-Key": apiKey } : {}),
        },
        body: JSON.stringify(parsed.data),
      },
      BACKEND_QUESTIONS_TIMEOUT_MS,
    );

    if (!res.ok) {
      const errorText = await res.text();
      console.error("[LungLens /api/generate-questions proxy] Backend error", {
        status: res.status,
        backendBase: base,
        errorText: errorText.slice(0, 500),
      });
      return NextResponse.json({ educational_insights: [] }, { status: res.status });
    }

    const data = await parseJsonBody(res);
    if (!data) {
      return NextResponse.json({ educational_insights: [] }, { status: 502 });
    }
    return NextResponse.json(data);
  } catch (error) {
    console.error("[LungLens /api/generate-questions proxy] Network or unexpected error", error, {
      backendBase: base,
    });
    const isAbort = error instanceof Error && error.name === "AbortError";
    return NextResponse.json(
      { educational_insights: [] },
      { status: isAbort ? 504 : 502 },
    );
  }
}
