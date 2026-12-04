"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { FileDown, Loader2 } from "lucide-react";
import { useAppMotion } from "@/lib/app-motion";
import { useAppStore } from "@/store/useAppStore";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { ResultsImageTabs } from "@/components/results/ResultsImageTabs";
import { LlmEducatorCard } from "@/components/results/LlmEducatorCard";
import { FindingsCard } from "@/components/results/FindingsCard";
import { DoctorQuestions } from "@/components/results/DoctorQuestions";
import { LearnMoreCards } from "@/components/results/LearnMoreCards";
import { ResultsStickyDisclaimer } from "@/components/results/ResultsStickyDisclaimer";
import { EnsembleArchitectureAccordion } from "@/components/results/EnsembleArchitectureAccordion";
import { ResultsPipelineSummary } from "@/components/results/ResultsPipelineSummary";
import { ProvenanceImpactCard } from "@/components/results/ProvenanceImpactCard";
import { useI18n } from "@/hooks/useI18n";
import { useResultsSessionAndInsights } from "@/hooks/useResultsSessionAndInsights";
import { useResultsPdfExport } from "@/hooks/useResultsPdfExport";
import { buildResultsViewModel } from "@/lib/results-view-model";
import {
  denseNetResponseFromAnalyzeModel3,
  mergeDenseNetDisplayForUi,
} from "@/lib/dense-net-from-analysis";
import { resolveFindingsBadgeSource } from "@/lib/provenance-ui";

function ResultsLlmReveal({ children }: { children: React.ReactNode }) {
  const { llmDelayedReveal } = useAppMotion();
  return (
    <motion.div
      initial={llmDelayedReveal.initial}
      animate={llmDelayedReveal.animate}
      transition={llmDelayedReveal.transition}
    >
      {children}
    </motion.div>
  );
}

export default function ResultsPage() {
  const { t, locale } = useI18n();
  const previewUrl = useAppStore((s) => s.previewUrl);
  const analysis = useAppStore((s) => s.analysis);
  const loading = useAppStore((s) => s.analysisLoading);
  const doctorReviewed = useAppStore((s) => s.doctorReviewed);
  const imageFile = useAppStore((s) => s.imageFile);
  const resetUploadFlow = useAppStore((s) => s.resetUploadFlow);
  const denseNetLoading = useAppStore((s) => s.denseNetLoading);
  const denseNetResult = useAppStore((s) => s.denseNetResult);

  const denseNetFromAnalyze = analysis ? denseNetResponseFromAnalyzeModel3(analysis) : null;
  const denseNetDisplay = analysis
    ? mergeDenseNetDisplayForUi(denseNetFromAnalyze, denseNetResult)
    : null;

  const { sessionRestored, educationalInsights, insightsSource, isQuestionsLoading } =
    useResultsSessionAndInsights({
      analysis,
      loading,
      denseNetDisplay,
      locale,
    });

  const viewModel = analysis
    ? buildResultsViewModel({
        analysis,
        denseNetFromAnalyze,
        denseNetDisplay,
        denseNetLoading,
        educationalInsights,
        insightsSource,
        locale,
        t,
      })
    : null;

  const { isExportingPdf, exportError, exportPdf } = useResultsPdfExport({
    analysis,
    previewUrl,
    locale,
    t,
    viewModel,
  });

  if (!analysis && (loading || !sessionRestored)) {
    return (
      <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden />
        <p className="text-sm">{t("results.loading")}</p>
      </div>
    );
  }

  if (!analysis || !viewModel) {
    return (
      <div className="flex min-h-[30vh] items-center justify-center text-sm text-muted-foreground">
        {t("results.redirecting")}
      </div>
    );
  }

  return (
    <div className="relative pb-28">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t("results.title")}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{t("results.subtitle")}</p>
          <p className="mt-2 inline-flex rounded-full border px-2 py-0.5 text-xs font-medium text-muted-foreground">
            {t("results.runModeTitle")}: {viewModel.runModeLabel}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={exportPdf} disabled={isExportingPdf}>
            {isExportingPdf ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden />
                {t("results.exportingPdf")}
              </>
            ) : (
              <>
                <FileDown className="mr-2 h-4 w-4" aria-hidden />
                {t("results.exportPdf")}
              </>
            )}
          </Button>
          <Button variant="outline" size="sm" asChild>
            <Link
              href="/upload"
              onClick={() => {
                resetUploadFlow();
              }}
            >
              {t("results.newUpload")}
            </Link>
          </Button>
        </div>
      </div>
      {exportError && <p className="mt-3 text-sm text-destructive">{exportError}</p>}

      <Alert className="mt-6 border-amber-400 bg-amber-50 text-foreground shadow-md" role="alert">
        <AlertDescription className="text-sm font-semibold leading-relaxed text-amber-950">
          <span className="font-bold">{t("results.complianceImportant")}:</span>{" "}
          {t("results.sticky")}
        </AlertDescription>
      </Alert>

      {doctorReviewed === false && (
        <Alert className="mt-4 border-amber-300 bg-amber-100/90 text-foreground shadow-sm">
          <AlertDescription className="text-sm font-medium text-amber-950">
            ⚠️ {t("results.noDoctor")}
          </AlertDescription>
        </Alert>
      )}

      <motion.div
        className="mt-8"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
      >
        <ResultsImageTabs
          analysis={analysis}
          denseNetDisplay={denseNetDisplay}
          previewUrl={previewUrl}
          fileLabel={imageFile?.name ?? null}
        />
      </motion.div>

      <ResultsPipelineSummary
        analysis={analysis}
        denseNetDisplay={denseNetDisplay}
        previewUrl={previewUrl}
        viewModel={viewModel}
        t={t}
      />

      {analysis.llm_evaluation?.text?.trim() ? (
        <ResultsLlmReveal>
          <LlmEducatorCard llm={analysis.llm_evaluation} locale={locale} t={t} />
        </ResultsLlmReveal>
      ) : null}

      <div className="mt-6">
        <EnsembleArchitectureAccordion />
      </div>

      <ProvenanceImpactCard rows={viewModel.impactRows} t={t} />

      <div className="mt-10 space-y-10">
        <FindingsCard
          predictions={viewModel.predictions}
          findingsBadgeSource={resolveFindingsBadgeSource(analysis.provenance)}
        />
        <DoctorQuestions
          findings={viewModel.findingsForSections}
          insightsProvenance={
            insightsSource === "llm"
              ? "llm"
              : insightsSource === "rules"
                ? "rules"
                : (analysis.provenance?.doctor_questions ??
                  (viewModel.nestedProv ? "rules" : undefined))
          }
          insights={isQuestionsLoading ? null : viewModel.resolvedInsights}
          isLoading={isQuestionsLoading}
        />
        <LearnMoreCards
          findings={viewModel.learnMoreFindings}
          anatomyGuideProvenance={
            analysis.provenance?.anatomy_guide ?? (viewModel.nestedProv ? "static" : undefined)
          }
        />
      </div>

      <ResultsStickyDisclaimer />
    </div>
  );
}
