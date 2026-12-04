"use client";

import { useCallback, useState } from "react";
import { buildEducationReportPdf } from "@/lib/pdf-report";
import { pickLlmMarkdownForLocale } from "@/lib/llm-evaluation-display";
import { conditionName } from "@/lib/i18n";
import type { ResultsViewModel, TranslateFn } from "@/lib/results-view-model";
import type { Locale } from "@/store/useLocaleStore";
import type { AnalyzeSuccessResponse } from "@/types";

export function useResultsPdfExport(params: {
  analysis: AnalyzeSuccessResponse | null;
  previewUrl: string | null;
  locale: Locale;
  t: TranslateFn;
  viewModel: ResultsViewModel | null;
}) {
  const { analysis, previewUrl, locale, t, viewModel } = params;
  const [isExportingPdf, setIsExportingPdf] = useState(false);
  const [exportError, setExportError] = useState<string | null>(null);

  const exportPdf = useCallback(async () => {
    if (isExportingPdf || !analysis || !viewModel) return;
    setExportError(null);
    setIsExportingPdf(true);
    try {
      await buildEducationReportPdf({
        filename: "lunglens-education-report",
        reportHeaderTitle: t("results.pdfReportHeaderTitle"),
        generatedAtLabel: t("results.pdfGeneratedAt"),
        generatedAtValue: new Date().toLocaleString(),
        documentSubtitle: t("results.subtitle"),
        llmSectionTitle: t("results.llmEducatorTitle"),
        llmMarkdown:
          analysis.llm_evaluation?.status === "success"
            ? (() => {
                const md = pickLlmMarkdownForLocale(analysis.llm_evaluation, locale);
                return md.trim() ? md : null;
              })()
            : null,
        pipelineTitle: t("results.pipelineTitle"),
        pipelineSections: [
          {
            heading: t("results.pdfSection.visualXray"),
            rows: [
              { primary: viewModel.model1SummaryText, poweredBy: t("results.poweredBy.model1") },
              {
                primary: viewModel.model2VisionSummaryText ?? "",
                poweredBy: t("results.poweredBy.model2"),
              },
              {
                primary: viewModel.model3SummaryText ?? t("results.model3DenseNet.unavailable"),
                poweredBy: t("results.poweredBy.model3"),
              },
              {
                primary: viewModel.model4SwintSummaryText,
                poweredBy: t("results.poweredBy.model4"),
              },
              {
                primary: viewModel.model5DenseNetSummaryText,
                poweredBy: t("results.poweredBy.model5"),
              },
            ],
          },
          {
            heading: t("results.pdfSection.clinicalAssessment"),
            rows: [
              {
                primary: viewModel.model6ClinicalLine,
                poweredBy: t("results.poweredBy.model6"),
              },
            ],
          },
        ],
        gateLine: analysis.gate
          ? `${t("results.gateDecision")}: ${viewModel.gateLabel(analysis.gate.route)} (${viewModel.gateLabel(analysis.gate.reason)})`
          : null,
        clinicalRiskLine: analysis.clinical_risk?.enabled
          ? `${t("results.model3Risk")}: ${viewModel.riskLabel(analysis.clinical_risk.risk_level)} / ${viewModel.riskLabel(analysis.clinical_risk.severity)}`
          : null,
        reportSummaryLabel: t("results.reportSummary"),
        reportSummaryValue: viewModel.reportSummary ?? t("results.questionnaireRequired"),
        findingsTitle: t("results.anatomyHeader"),
        findings: viewModel.findingsForSections.map((f) => ({
          label: conditionName(locale, f.label),
          scorePct: Math.round(f.score * 100),
        })),
        noFindingsText: t("results.noSignificant"),
        doctorQuestionsTitle: t("results.questionsTitle"),
        doctorQuestions: viewModel.pdfInsightLines,
        warningsTitle: t("results.warningsTitle"),
        warnings: viewModel.warningMessages,
        footerDisclaimer: t("results.sticky"),
        xrayTitle: t("results.pdfXray"),
        attentionMapTitle: t("results.pdfAttentionMap"),
        xrayUrl: previewUrl,
        heatmapBase64: viewModel.attentionHeatmapBase64 || null,
      });
    } catch {
      setExportError(t("results.exportPdfError"));
    } finally {
      setIsExportingPdf(false);
    }
  }, [analysis, isExportingPdf, locale, previewUrl, t, viewModel]);

  return { isExportingPdf, exportError, exportPdf };
}
