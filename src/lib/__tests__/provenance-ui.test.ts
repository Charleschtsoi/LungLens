import { describe, expect, it } from "vitest";
import {
  bothClassifierModelsLive,
  buildFlatProvenanceSummary,
  buildNestedProvenanceSummary,
  flatPipelineImpactRows,
  hybridRunModeBannerMessage,
  nestedProvenanceImpactRows,
  normalizeProvenanceSectionSource,
  normalizeToBadgeSource,
  pipelineProvenanceSource,
} from "@/lib/provenance-ui";
import type { AnalyzeProvenance } from "@/types";

const passthroughT = (key: string, fallback?: string) => fallback ?? key;

describe("provenance-ui", () => {
  it("normalizes badge and flat provenance source strings", () => {
    expect(normalizeToBadgeSource("rules")).toBe("rule");
    expect(normalizeToBadgeSource(" MODEL ")).toBe("model");
    expect(normalizeToBadgeSource("llm")).toBe("llm");
    expect(normalizeToBadgeSource("static")).toBe("static");
    expect(normalizeToBadgeSource("unknown")).toBeNull();
    expect(normalizeToBadgeSource(null)).toBeNull();

    expect(normalizeProvenanceSectionSource("rule")).toBe("rules");
    expect(normalizeProvenanceSectionSource("rules")).toBe("rules");
    expect(normalizeProvenanceSectionSource("model")).toBe("model");
  });

  it("prefers nested modelN.source over flat modelN_result", () => {
    const prov: AnalyzeProvenance = {
      run_mode: "hybrid",
      model1_result: "rules",
      model1: { source: "model", status: "ok" },
      model2_result: "rules",
    };

    expect(pipelineProvenanceSource(prov, "model1")).toBe("model");
    expect(pipelineProvenanceSource(prov, "model2")).toBe("rules");
    expect(bothClassifierModelsLive(prov)).toBe(true);
  });

  it("builds appropriate hybrid banner messages", () => {
    const m1Only: AnalyzeProvenance = {
      run_mode: "hybrid",
      model1: { source: "model", status: "ok" },
      model2: { source: "rule", status: "fallback" },
    };
    expect(hybridRunModeBannerMessage(m1Only, passthroughT)).toContain("Model 1 used a live classifier");

    const bothLive: AnalyzeProvenance = {
      run_mode: "hybrid",
      model1: { source: "model", status: "ok" },
      model2: { source: "model", status: "ok" },
    };
    expect(hybridRunModeBannerMessage(bothLive, passthroughT)).toBe("");
  });

  it("summarizes nested provenance including consecutive skipped ranges", () => {
    const prov: AnalyzeProvenance = {
      run_mode: "hybrid",
      model1: { source: "model", status: "ok" },
      model2: { source: "model", status: "skipped" },
      model3: { source: "model", status: "skipped" },
      model4: { source: "llm", status: "ok" },
    };

    const summary = buildNestedProvenanceSummary(prov, passthroughT);
    expect(summary).toContain("Model 1 uses a real ML model.");
    expect(summary).toContain("Models 2-3 were skipped.");
    expect(summary).toContain("Model 4 is LLM-based.");
  });

  it("builds flat provenance summary and ordered impact rows", () => {
    const prov: AnalyzeProvenance = {
      run_mode: "real",
      model1_result: "model",
      findings: "rules",
      doctor_questions: "llm",
      anatomy_guide: "static",
    };

    const flatSummary = buildFlatProvenanceSummary(
      prov,
      (key, fallback) => {
        if (key === "results.provenance.narrative.model") return "From ML: {list}.";
        if (key === "results.provenance.narrative.rules") return "From rules: {list}.";
        if (key === "results.provenance.narrative.llm") return "From LLM: {list}.";
        if (key === "results.provenance.narrative.static") return "Static: {list}.";
        return fallback ?? key;
      },
      "en",
    );
    expect(flatSummary).toContain("From ML: model1_result.");
    expect(flatSummary).toContain("From rules: findings.");
    expect(flatSummary).toContain("From LLM: doctor_questions.");
    expect(flatSummary).toContain("Static: anatomy_guide.");

    const flatRows = flatPipelineImpactRows(prov, undefined, passthroughT);
    expect(flatRows.length).toBeGreaterThanOrEqual(6);

    const nestedRows = nestedProvenanceImpactRows(
      {
        run_mode: "real",
        model1: { source: "model", status: "ok" },
        model3: { source: "model", status: "ok" },
        model4: { source: "llm", status: "ok" },
      },
      passthroughT,
    );
    expect(nestedRows.some((r) => r.section.includes("Model 1"))).toBe(true);
    expect(nestedRows.some((r) => r.section.includes("Model 3"))).toBe(true);
  });
});
