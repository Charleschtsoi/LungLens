import { z } from "zod";

/** Safe path segment schema for async analyze job polling. */
export const jobIdSchema = z
  .string()
  .trim()
  .min(1, "Missing job id.")
  .max(128, "Job id is too long.")
  .regex(/^[a-zA-Z0-9_-]+$/, "Invalid job id format.");

/** Request body schema for `POST /api/generate-questions`. */
export const generateQuestionsRequestSchema = z.object({
  high_attention_findings: z
    .array(z.string().trim().min(1).max(120))
    .min(1, "At least one finding is required.")
    .max(20, "Too many findings."),
  gemini_api_key: z.string().trim().max(512).optional(),
  locale: z.string().trim().max(32).optional(),
  scan_summary: z.string().trim().max(2_000).optional(),
});

export type GenerateQuestionsRequestPayload = z.infer<typeof generateQuestionsRequestSchema>;

const MAX_QUESTIONNAIRE_JSON_BYTES = 16_384;

/**
 * Optional questionnaire JSON object submitted alongside an X-ray.
 * Validates known fields while allowing forward-compatible extra fields.
 */
export const questionnaireObjectSchema = z
  .object({
    age: z.number().finite().min(0).max(130).optional(),
    fever: z.boolean().optional(),
    coughDurationDays: z.number().finite().min(0).max(3_650).optional(),
    smoking: z.enum(["never", "former", "current"]).optional(),
    breathingDifficulty: z.enum(["none", "mild", "severe"]).optional(),
  })
  .passthrough();

export type QuestionnaireValidationResult =
  | { ok: true; serialized: string | null }
  | { ok: false; error: string };

/**
 * Validates an optional multipart `questionnaire` JSON string field.
 * Empty / omitted values are valid and return `serialized: null`.
 */
export function validateOptionalQuestionnaireField(
  raw: FormDataEntryValue | null,
): QuestionnaireValidationResult {
  if (raw === null) return { ok: true, serialized: null };
  if (typeof raw !== "string") {
    return { ok: false, error: "Questionnaire field must be a JSON string." };
  }
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, serialized: null };
  if (trimmed.length > MAX_QUESTIONNAIRE_JSON_BYTES) {
    return { ok: false, error: "Questionnaire payload exceeds size limit." };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return { ok: false, error: "Questionnaire field must be valid JSON." };
  }

  const checked = questionnaireObjectSchema.safeParse(parsed);
  if (!checked.success) {
    return { ok: false, error: "Questionnaire must be a valid JSON object." };
  }

  return { ok: true, serialized: JSON.stringify(checked.data) };
}
