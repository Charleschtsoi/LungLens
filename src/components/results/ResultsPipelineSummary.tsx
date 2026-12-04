"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PipelineModelBadge } from "@/components/results/PipelineModelBadge";
import { SectionSourceBadge } from "@/components/results/SectionSourceBadge";
import { DenseNetPipelineBlock } from "@/components/results/DenseNetPipelineBlock";
import {
  VisualXrayPipelineSection,
  type VisualPipelineRowView,
} from "@/components/results/VisualXrayPipelineSection";
import { ProbabilityBarList } from "@/components/results/ProbabilityBarList";
import { pipelineProvenanceSource } from "@/lib/provenance-ui";
import { modelResultToneFromPrediction } from "@/lib/model-summary-display";
import {
  formatModel6ClinicalHeadline,
  model6ClinicalProbabilityRows,
  model6HeadlineTone,
} from "@/lib/model6-tabular";
import type { VisualPipelineModelSlot } from "@/lib/ensemble-architecture";
import type { ResultsViewModel, TranslateFn } from "@/lib/results-view-model";
import type { AnalyzeSuccessResponse, DenseNetResponse } from "@/types";

const MODEL6_LABEL_KEYS: Record<string, string> = {
  "High COPD Risk": "results.model2Clinical.labelHigh",
  "Low COPD Risk": "results.model2Clinical.labelLow",
};

interface ResultsPipelineSummaryProps {
  analysis: AnalyzeSuccessResponse;
  denseNetDisplay: DenseNetResponse | null;
  previewUrl: string | null;
  viewModel: ResultsViewModel;
  t: TranslateFn;
}

export function ResultsPipelineSummary({
  analysis,
  denseNetDisplay,
  previewUrl,
  viewModel,
  t,
}: ResultsPipelineSummaryProps) {
  const {
    model6Tabular,
    model2Vision,
    model1SummaryText,
    model2VisionSummaryText,
    model3SummaryText,
    model4SwintSummaryText,
    model5DenseNetSummaryText,
    model3Probabilities,
    model3PredictionLabel,
    reportSummary,
    nestedProv,
    denseNetLoadingEffective,
    gateLabel,
    riskLabel,
  } = viewModel;

  const model6ClinicalRow: VisualPipelineRowView = model6Tabular
    ? {
        summary: formatModel6ClinicalHeadline(model6Tabular, t),
        poweredByKey: "results.poweredBy.model6",
        available: true,
        headlineTone: model6HeadlineTone(model6Tabular),
        trailing: (
          <PipelineModelBadge
            modelNumber={6}
            live
            provenanceSource={pipelineProvenanceSource(analysis.provenance, "model6")}
            className="px-2 py-0 text-xs"
          />
        ),
        extra: (
          <ProbabilityBarList
            title={t("results.model2Clinical.probabilitiesTitle")}
            rows={model6ClinicalProbabilityRows(model6Tabular).map((row) => ({
              ...row,
              label: t(MODEL6_LABEL_KEYS[row.key] ?? row.key, row.label),
            }))}
          />
        ),
      }
    : {
        summary: t("results.model2Clinical.unavailable"),
        poweredByKey: "results.poweredBy.model6",
        available: false,
        headlineTone: "muted",
        trailing: (
          <PipelineModelBadge
            modelNumber={6}
            live={false}
            provenanceSource={pipelineProvenanceSource(analysis.provenance, "model6")}
            className="px-2 py-0 text-xs"
          />
        ),
      };

  const visualPipelineRows: Record<VisualPipelineModelSlot, VisualPipelineRowView> = {
    model1: {
      summary: model1SummaryText,
      available: Boolean(analysis.model1),
      headlineTone: modelResultToneFromPrediction(analysis.model1?.label),
      poweredByKey: "results.poweredBy.model1",
      probabilities: analysis.model1?.probabilities ?? null,
      trailing: (
        <PipelineModelBadge
          modelNumber={1}
          live={Boolean(analysis.model1)}
          provenanceSource={pipelineProvenanceSource(analysis.provenance, "model1")}
          className="px-2 py-0 text-xs"
        />
      ),
    },
    model2: {
      summary: model2VisionSummaryText,
      available: model2Vision?.status === "success",
      headlineTone: modelResultToneFromPrediction(model2Vision?.prediction ?? model2Vision?.label),
      poweredByKey: "results.poweredBy.model2",
      probabilities: model2Vision?.probabilities ?? null,
      trailing: (
        <PipelineModelBadge
          modelNumber={2}
          live={model2Vision?.status === "success"}
          className="px-2 py-0 text-xs"
        />
      ),
    },
    model3: {
      summary: model3SummaryText ?? t("results.model3DenseNet.unavailable"),
      available: Boolean(model3SummaryText || denseNetDisplay?.success),
      headlineTone: modelResultToneFromPrediction(model3PredictionLabel),
      poweredByKey: "results.poweredBy.model3",
      probabilities: model3Probabilities,
      trailing: denseNetDisplay?.success ? (
        <PipelineModelBadge modelNumber={3} live className="px-2 py-0 text-xs" />
      ) : (
        <p className="text-xs text-muted-foreground">{t("results.model3DenseNet.unavailable")}</p>
      ),
      extra: (
        <DenseNetPipelineBlock
          compact
          loading={denseNetLoadingEffective}
          result={denseNetDisplay}
          previewUrl={previewUrl}
        />
      ),
    },
    model4_swint: {
      summary: model4SwintSummaryText,
      available: analysis.model4_swint?.status === "success",
      headlineTone: modelResultToneFromPrediction(analysis.model4_swint?.prediction),
      poweredByKey: "results.poweredBy.model4",
      probabilities: analysis.model4_swint?.probabilities ?? null,
      trailing: (
        <PipelineModelBadge
          modelNumber={4}
          live={analysis.model4_swint?.status === "success"}
          className="px-2 py-0 text-xs"
        />
      ),
    },
    model5_densenet: {
      summary: model5DenseNetSummaryText,
      available: analysis.model5_densenet?.status === "success",
      headlineTone: modelResultToneFromPrediction(analysis.model5_densenet?.prediction),
      poweredByKey: "results.poweredBy.model5",
      probabilities: analysis.model5_densenet?.probabilities ?? null,
      trailing: (
        <PipelineModelBadge
          modelNumber={5}
          live={analysis.model5_densenet?.status === "success"}
          className="px-2 py-0 text-xs"
        />
      ),
    },
  };

  return (
    <div className="mt-8 grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("results.pipelineTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-5 text-sm text-muted-foreground">
          <VisualXrayPipelineSection rows={visualPipelineRows} clinicalRow={model6ClinicalRow} />

          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 flex-1">
              <span className="font-medium text-foreground">{t("results.gateDecision")}: </span>
              {analysis.gate
                ? `${gateLabel(analysis.gate.route)} (${gateLabel(analysis.gate.reason)})`
                : t("results.na")}
            </p>
            <SectionSourceBadge
              source={analysis.provenance?.gate_decision ?? (nestedProv ? "rule" : undefined)}
            />
          </div>
          {analysis.clinical_risk?.enabled && (
            <p>
              <span className="font-medium text-foreground">{t("results.model3Risk")}: </span>
              {riskLabel(analysis.clinical_risk.risk_level)} /{" "}
              {riskLabel(analysis.clinical_risk.severity)}
            </p>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">{t("results.timingReportTitle")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">{t("results.totalLatency")}: </span>
            {analysis.timing_ms ? `${analysis.timing_ms.total} ms` : t("results.na")}
          </p>
          <div className="flex flex-wrap items-start justify-between gap-2">
            <p className="min-w-0 flex-1">
              <span className="font-medium text-foreground">{t("results.reportSummary")}: </span>
              {reportSummary ?? t("results.questionnaireRequired")}
            </p>
            <SectionSourceBadge
              source={analysis.provenance?.report_summary ?? analysis.provenance?.model4?.source}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
