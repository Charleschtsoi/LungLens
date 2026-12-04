import { describe, expect, it } from "vitest";
import {
  classifyPneumoniaSubtype,
  confidenceTier,
  getMergedNotableFindingsForAiNotice,
  getNotableFindings,
  modelClassKeyToFindingLabel,
  normalizeProbabilityToUnit,
  tierBarSegments,
} from "@/lib/findings-utils";
import type { AnalyzeSuccessResponse, Predictions } from "@/types";

describe("findings-utils", () => {
  it("computes confidence tiers and bar segments", () => {
    expect(confidenceTier(0.2)).toBe("Low");
    expect(confidenceTier(0.44)).toBe("Low");
    expect(confidenceTier(0.45)).toBe("Moderate");
    expect(confidenceTier(0.64)).toBe("Moderate");
    expect(confidenceTier(0.65)).toBe("High");

    expect(tierBarSegments("Low")).toBe(1);
    expect(tierBarSegments("Moderate")).toBe(2);
    expect(tierBarSegments("High")).toBe(3);
  });

  it("normalizes probabilities in 0-1 and 0-100 scales safely", () => {
    expect(normalizeProbabilityToUnit(0.75)).toBe(0.75);
    expect(normalizeProbabilityToUnit(82)).toBe(0.82);
    expect(normalizeProbabilityToUnit(140)).toBe(1);
    expect(normalizeProbabilityToUnit(-0.5)).toBe(0);
    expect(normalizeProbabilityToUnit(Number.NaN)).toBe(0);
  });

  it("maps model class keys and pneumonia subtypes accurately", () => {
    expect(modelClassKeyToFindingLabel("Normal")).toBeNull();
    expect(modelClassKeyToFindingLabel("Other")).toBeNull();
    expect(modelClassKeyToFindingLabel("COVID-19")).toBe("COVID-19");
    expect(modelClassKeyToFindingLabel("Infiltration")).toBe("Lung Opacity");
    expect(modelClassKeyToFindingLabel("Viral Pneumonia")).toBe("Pneumonia");

    expect(classifyPneumoniaSubtype("Pneumonia-Bacteria")).toBe("bacterial");
    expect(classifyPneumoniaSubtype("Viral Pneumonia")).toBe("viral");
    expect(classifyPneumoniaSubtype("Pneumonia-Virus")).toBe("viral");
    expect(classifyPneumoniaSubtype("Pneumonia")).toBe("generic");
    expect(classifyPneumoniaSubtype("Lung Opacity")).toBe("none");
  });

  it("filters notable findings above 0.3 and sorts descending", () => {
    const preds: Predictions = {
      Pneumonia: 0.72,
      "Lung Opacity": 0.3,
      "COVID-19": 0.85,
    };
    expect(getNotableFindings(preds)).toEqual([
      { label: "COVID-19", score: 0.85 },
      { label: "Pneumonia", score: 0.72 },
    ]);
  });

  it("merges bacterial/viral pneumonia subtypes and folds generic pneumonia row when subtypes exist", () => {
    const predictions: Predictions = {
      Pneumonia: 0.88,
      "Lung Opacity": 0.1,
      "COVID-19": 0.1,
    };
    const analysis: AnalyzeSuccessResponse = {
      success: true,
      predictions,
      gradcam: {
        heatmap_base64: "abc",
        top_prediction: "Pneumonia",
        confidence: 0.88,
      },
      model1: {
        label: "Pneumonia-Bacteria",
        confidence: 0.76,
        probabilities: {
          Normal: 0.1,
          "Pneumonia-Bacteria": 0.76,
          "Pneumonia-Virus": 0.14,
        },
      },
      model3: {
        model_name: "DenseNet-121",
        prediction: "Pneumonia",
        confidence: 0.82,
        probabilities: {
          Normal: 0.08,
          Pneumonia: 0.82,
          "COVID-19": 0.1,
        },
      },
    };

    const merged = getMergedNotableFindingsForAiNotice(predictions, analysis, null);
    expect(merged).toHaveLength(1);
    expect(merged[0]).toMatchObject({
      label: "Pneumonia",
      noticeKind: "pneumonia_bacterial",
      score: 0.88,
    });
  });
});
