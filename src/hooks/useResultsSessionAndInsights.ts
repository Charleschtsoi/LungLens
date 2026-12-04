"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAppStore } from "@/store/useAppStore";
import { readPersistedAnalyzeSuccessFromSession } from "@/lib/analysis-session-storage";
import { readStoredGeminiApiKey } from "@/lib/gemini-client-storage";
import { buildHighAttentionFindingKeys } from "@/lib/high-attention-findings";
import { buildScanSummaryForInsights } from "@/lib/results-view-model";
import type { Locale } from "@/store/useLocaleStore";
import type { AnalyzeSuccessResponse, DenseNetResponse, EducationalInsight } from "@/types";

export function useResultsSessionAndInsights(params: {
  analysis: AnalyzeSuccessResponse | null;
  loading: boolean;
  denseNetDisplay: DenseNetResponse | null;
  locale: Locale;
}) {
  const { analysis, loading, denseNetDisplay, locale } = params;
  const router = useRouter();

  const [educationalInsights, setEducationalInsights] = useState<EducationalInsight[] | null>(null);
  const [insightsSource, setInsightsSource] = useState<"llm" | "rules" | null>(null);
  const [isQuestionsLoading, setIsQuestionsLoading] = useState(false);
  const [sessionRestored, setSessionRestored] = useState(false);
  const hasFetchedQuestions = useRef(false);
  const prevAnalysisRef = useRef<typeof analysis | undefined>(undefined);

  useLayoutEffect(() => {
    if (typeof window === "undefined") return;
    if (analysis) {
      setSessionRestored(true);
      useAppStore.getState().setAnalysisLoading(false);
      return;
    }
    const restored = readPersistedAnalyzeSuccessFromSession();
    if (restored) {
      useAppStore.getState().setAnalysis(restored);
      useAppStore.getState().setAnalysisLoading(false);
    }
    setSessionRestored(true);
  }, [analysis]);

  useEffect(() => {
    if (loading || !sessionRestored) return;
    if (!analysis) {
      router.replace("/upload");
    }
  }, [analysis, loading, router, sessionRestored]);

  useEffect(() => {
    if (prevAnalysisRef.current !== analysis) {
      hasFetchedQuestions.current = false;
      prevAnalysisRef.current = analysis;
      setIsQuestionsLoading(false);
    }

    if (!analysis) {
      setEducationalInsights(null);
      setInsightsSource(null);
      setIsQuestionsLoading(false);
      return;
    }

    if (hasFetchedQuestions.current) {
      return;
    }

    const high_attention_findings = buildHighAttentionFindingKeys(analysis, denseNetDisplay);
    if (high_attention_findings.length === 0) {
      setEducationalInsights(null);
      setInsightsSource(null);
      setIsQuestionsLoading(false);
      hasFetchedQuestions.current = true;
      return;
    }

    const fetchInsights = async () => {
      hasFetchedQuestions.current = true;
      setIsQuestionsLoading(true);
      const geminiApiKey = readStoredGeminiApiKey();
      try {
        const res = await fetch("/api/generate-questions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            high_attention_findings,
            gemini_api_key: geminiApiKey,
            locale,
            scan_summary: buildScanSummaryForInsights(analysis),
          }),
        });

        if (!res.ok) {
          throw new Error(`Proxy returned status ${res.status}`);
        }

        const data: unknown = await res.json();
        const rawList =
          data && typeof data === "object"
            ? (data as { educational_insights?: unknown }).educational_insights
            : undefined;
        const source =
          data && typeof data === "object" && (data as { source?: string }).source === "llm"
            ? "llm"
            : "rules";
        if (!Array.isArray(rawList)) {
          setEducationalInsights([]);
          setInsightsSource(null);
          return;
        }
        const list = rawList.flatMap((item, i): EducationalInsight[] => {
          if (!item || typeof item !== "object") return [];
          const row = item as Record<string, unknown>;
          const text = typeof row.text === "string" ? row.text.trim() : "";
          if (!text) return [];
          const title =
            typeof row.title === "string" && row.title.trim()
              ? row.title.trim()
              : text.slice(0, 72);
          return [
            {
              id: typeof row.id === "string" ? row.id : `i${i + 1}`,
              title,
              text,
              finding_trigger:
                typeof row.finding_trigger === "string" ? row.finding_trigger : "General",
              category: typeof row.category === "string" ? row.category : undefined,
            },
          ];
        });
        setEducationalInsights(list);
        setInsightsSource(source);
      } catch {
        setEducationalInsights([]);
        setInsightsSource(null);
      } finally {
        setIsQuestionsLoading(false);
      }
    };

    void fetchInsights();
  }, [analysis, denseNetDisplay, locale]);

  return {
    sessionRestored,
    educationalInsights,
    insightsSource,
    isQuestionsLoading,
  };
}
