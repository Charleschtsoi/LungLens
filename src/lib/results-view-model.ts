import { getNotableFindings } from "@/lib/findings-utils";
import {
  buildEducationalInsights,
  educationalInsightsToPdfLines,
} from "@/lib/educational-insights";
import { model3PredictionString } from "@/lib/dense-net-from-analysis";
import { aiNoticeRowHeadline, conditionName } from "@/lib/i18n";
import {
  flatPipelineImpactRows,
  isFlatSectionProvenance,
  isNestedStageProvenance,
  nestedProvenanceImpactRows,
  type ImpactRow,
} from "@/lib/provenance-ui";
import { formatClassifierSummaryLine } from "@/lib/model-summary-display";
import { model2VisionFromAnalysis } from "@/lib/model2-vision";
import {
  formatModel6ClinicalHeadline,
  model6TabularFromAnalysis,
} from "@/lib/model6-tabular";
import type { Locale } from "@/store/useLocaleStore";
import type {
  AiNoticeFindingRow,
  AnalyzeSuccessResponse,
  DenseNetResponse,
  EducationalInsight,
  FindingLabel,
  Model2VisionResult,
  Model6TabularResult,
  Predictions,
} from "@/types";

export type TranslateFn = (key: string, fallback?: string) => string;

export function buildScanSummaryForInsights(analysis: AnalyzeSuccessResponse): string {
  const parts: string[] = [];
  if (analysis.gradcam?.top_prediction) {
    parts.push(`Top attention: ${analysis.gradcam.top_prediction}`);
  }
  if (analysis.model1?.label) parts.push(`Model 1: ${analysis.model1.label}`);
  const m3 = model3PredictionString(analysis.model3);
  if (m3) parts.push(`Model 3: ${m3}`);
  const m2 = model2VisionFromAnalysis(analysis);
  if (m2?.prediction) parts.push(`Model 2: ${m2.prediction}`);
  const m6 = model6TabularFromAnalysis(analysis);
  if (m6?.prediction) parts.push(`Model 6 COPD: ${m6.prediction}`);
  return parts.join("; ");
}

/** Raw base64 for attention overlay (tabs + PDF); strips `data:image/...;base64,` if present. */
export function heatmapBase64ForDisplay(raw: string | null | undefined): string {
  if (!raw || !raw.trim()) return "";
  const t = raw.trim();
  const m = /^data:image\/\w+;base64,(.+)$/i.exec(t);
  return m && m[1] ? m[1] : t;
}

function buildModel3SummaryText(
  analysis: AnalyzeSuccessResponse,
  denseNetDisplay: DenseNetResponse | null,
  stageLabel: (value: string) => string,
  t: TranslateFn,
): string | null {
  if (
    denseNetDisplay?.success &&
    denseNetDisplay.prediction &&
    Number.isFinite(denseNetDisplay.confidence)
  ) {
    return formatClassifierSummaryLine(stageLabel, denseNetDisplay.prediction, {
      confidence: denseNetDisplay.confidence,
      probabilities: denseNetDisplay.probabilities,
      t,
    });
  }

  const m3 = analysis.model3 as
    | {
        prediction?: string | { class_name?: string; confidence_score?: number };
        class_name?: string;
        confidence_score?: number;
        confidence?: number;
        probabilities?: Record<string, number>;
      }
    | null
    | undefined;
  if (!m3) return null;

  const nestedPrediction =
    m3.prediction && typeof m3.prediction === "object" && !Array.isArray(m3.prediction)
      ? m3.prediction
      : null;
  const className =
    (nestedPrediction && typeof nestedPrediction.class_name === "string"
      ? nestedPrediction.class_name
      : undefined) ??
    (typeof m3.class_name === "string" ? m3.class_name : undefined) ??
    (typeof m3.prediction === "string" ? m3.prediction : undefined);
  const confidenceScore =
    (nestedPrediction &&
    typeof nestedPrediction.confidence_score === "number" &&
    Number.isFinite(nestedPrediction.confidence_score)
      ? nestedPrediction.confidence_score
      : undefined) ??
    (typeof m3.confidence_score === "number" && Number.isFinite(m3.confidence_score)
      ? m3.confidence_score
      : undefined) ??
    (typeof m3.confidence === "number" && Number.isFinite(m3.confidence)
      ? m3.confidence
      : undefined);

  if (!className || !Number.isFinite(confidenceScore)) return null;
  return formatClassifierSummaryLine(stageLabel, className, {
    confidence: confidenceScore as number,
    probabilities: m3.probabilities,
    t,
  });
}

export interface ResultsViewModel {
  predictions: Predictions;
  attentionHeatmapBase64: string;
  findingsForSections: { label: FindingLabel; score: number }[];
  model6Tabular: Model6TabularResult | null;
  model2Vision: Model2VisionResult | null;
  learnMoreFindings: { label: FindingLabel; sectionKey: string }[];
  model1SummaryText: string;
  model2VisionSummaryText: string;
  model3SummaryText: string | null;
  model4SwintSummaryText: string;
  model5DenseNetSummaryText: string;
  model6ClinicalLine: string;
  model3Probabilities: Record<string, number> | null;
  model3PredictionLabel: string;
  reportSummary: string | null;
  resolvedInsights: EducationalInsight[];
  pdfInsightLines: string[];
  runModeLabel: string;
  warningMessages: string[];
  nestedProv: boolean;
  denseNetLoadingEffective: boolean;
  impactRows: ImpactRow[];
  gateLabel: (value: string) => string;
  riskLabel: (value: string) => string;
}

export function buildResultsViewModel(params: {
  analysis: AnalyzeSuccessResponse;
  denseNetFromAnalyze: DenseNetResponse | null;
  denseNetDisplay: DenseNetResponse | null;
  denseNetLoading: boolean;
  educationalInsights: EducationalInsight[] | null;
  insightsSource: "llm" | "rules" | null;
  locale: Locale;
  t: TranslateFn;
}): ResultsViewModel {
  const {
    analysis,
    denseNetFromAnalyze,
    denseNetDisplay,
    denseNetLoading,
    educationalInsights,
    insightsSource,
    locale,
    t,
  } = params;

  const predictions = analysis.predictions;
  const model1GradcamRaw =
    analysis.model1?.gradcam && analysis.model1.gradcam.trim().length > 0
      ? analysis.model1.gradcam.trim()
      : null;
  const attentionHeatmapBase64 = heatmapBase64ForDisplay(
    model1GradcamRaw ?? analysis.gradcam.heatmap_base64,
  );
  const findingsForSections = getNotableFindings(predictions);
  const model6Tabular = model6TabularFromAnalysis(analysis) ?? null;
  const model2Vision = model2VisionFromAnalysis(analysis) ?? null;

  const learnMoreFindings = findingsForSections.map((f) => ({
    label: f.label,
    sectionKey: "id" in f && typeof f.id === "string" ? f.id : `finding-${f.label}`,
  }));

  const doctorQuestionFindings = findingsForSections.map((f) => {
    const row = f as AiNoticeFindingRow | { label: FindingLabel; score: number };
    const displayName =
      "noticeKind" in row
        ? aiNoticeRowHeadline(locale, row.label, row.noticeKind)
        : conditionName(locale, row.label);
    return { label: row.label, displayName };
  });

  const stageLabel = (value: string) => t(`stage.${value}`, value);
  const gateLabel = (value: string) => t(`gate.${value}`, value);
  const riskLabel = (value: string) => t(`risk.${value}`, value);

  const model1SummaryText = analysis.model1
    ? formatClassifierSummaryLine(stageLabel, analysis.model1.label, {
        confidence: analysis.model1.confidence,
        probabilities: analysis.model1.probabilities,
        t,
      })
    : t("results.na");

  const model2VisionSummaryText =
    model2Vision?.status === "success"
      ? formatClassifierSummaryLine(
          stageLabel,
          model2Vision.prediction ?? model2Vision.label ?? "Normal",
          {
            confidence: model2Vision.confidence,
            probabilities: model2Vision.probabilities,
            t,
          },
        )
      : t("results.na");

  const model3SummaryText = buildModel3SummaryText(analysis, denseNetDisplay, stageLabel, t);

  const model4SwintSummaryText =
    analysis.model4_swint?.status === "success"
      ? formatClassifierSummaryLine(stageLabel, analysis.model4_swint.prediction, {
          confidence: analysis.model4_swint.confidence,
          probabilities: analysis.model4_swint.probabilities,
          t,
        })
      : t("results.na");

  const model5DenseNetSummaryText =
    analysis.model5_densenet?.status === "success"
      ? formatClassifierSummaryLine(stageLabel, analysis.model5_densenet.prediction, {
          confidence: analysis.model5_densenet.confidence,
          probabilities: analysis.model5_densenet.probabilities,
          t,
        })
      : t("results.na");

  const model6ClinicalLine = model6Tabular
    ? formatModel6ClinicalHeadline(model6Tabular, t)
    : t("results.model6Clinical.unavailable");

  const reportSummary =
    locale === "en"
      ? (analysis.model4?.summary ?? null)
      : analysis.model4
        ? `${t("results.reportSummaryGenerated")} ${conditionName(locale, analysis.gradcam.top_prediction)}.`
        : null;

  const fallbackInsights = buildEducationalInsights(doctorQuestionFindings, locale);
  const resolvedInsights =
    insightsSource === "llm" && educationalInsights && educationalInsights.length > 0
      ? educationalInsights
      : fallbackInsights;
  const pdfInsightLines = educationalInsightsToPdfLines(resolvedInsights);

  const runMode = analysis.provenance?.run_mode ?? "real";
  const runModeLabel = t(`results.runMode.${runMode}`, runMode);
  const warningMessages = (analysis.warnings ?? []).map((w) => w.message);
  const flatProv = isFlatSectionProvenance(analysis.provenance);
  const nestedProv = isNestedStageProvenance(analysis.provenance);

  const denseNetLoadingEffective =
    denseNetLoading &&
    (denseNetFromAnalyze == null ||
      !denseNetFromAnalyze.success ||
      !denseNetFromAnalyze.gradcam?.trim());

  const impactRows: ImpactRow[] =
    nestedProv && analysis.provenance
      ? nestedProvenanceImpactRows(analysis.provenance, t, analysis)
      : flatProv && analysis.provenance
        ? flatPipelineImpactRows(analysis.provenance, analysis, t)
        : [
            {
              section: t("results.impact.pipelineSection"),
              source: t("results.impact.sourceModel"),
              sourceKind: "model",
              status:
                analysis.provenance?.model1?.status === "failed" ||
                analysis.provenance?.model2?.status === "failed"
                  ? t("results.impact.statusFailed")
                  : t("results.impact.statusOk"),
            },
            {
              section: t("results.impact.findingsSection"),
              source: t("results.impact.sourceRulesModel"),
              sourceKind: "rule",
              status:
                findingsForSections.length > 0
                  ? t("results.impact.statusOk")
                  : t("results.impact.statusFallback"),
            },
            {
              section: t("results.impact.questionsSection"),
              source: t("results.impact.sourceRulesModel"),
              sourceKind: "rule",
              status: t("results.impact.statusOk"),
            },
            {
              section: t("results.impact.reportSection"),
              source: t("results.impact.sourceLlm"),
              sourceKind: "llm",
              status: analysis.model4
                ? t("results.impact.statusOk")
                : t("results.impact.statusSkipped"),
            },
            {
              section: t("results.impact.anatomySection"),
              source: t("results.impact.sourceStatic"),
              sourceKind: "static",
              status: t("results.impact.statusOk"),
            },
          ];

  const model3Probabilities =
    denseNetDisplay?.success && denseNetDisplay.probabilities
      ? denseNetDisplay.probabilities
      : null;

  const model3PredictionLabel =
    denseNetDisplay?.success && denseNetDisplay.prediction
      ? denseNetDisplay.prediction
      : (model3PredictionString(analysis.model3) ?? "");

  return {
    predictions,
    attentionHeatmapBase64,
    findingsForSections,
    model6Tabular,
    model2Vision,
    learnMoreFindings,
    model1SummaryText,
    model2VisionSummaryText,
    model3SummaryText,
    model4SwintSummaryText,
    model5DenseNetSummaryText,
    model6ClinicalLine,
    model3Probabilities,
    model3PredictionLabel,
    reportSummary,
    resolvedInsights,
    pdfInsightLines,
    runModeLabel,
    warningMessages,
    nestedProv,
    denseNetLoadingEffective,
    impactRows,
    gateLabel,
    riskLabel,
  };
}
