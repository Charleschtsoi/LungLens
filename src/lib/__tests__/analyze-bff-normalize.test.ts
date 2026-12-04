import { describe, expect, it } from "vitest";
import { normalizeSuccessPayload } from "@/lib/analyze-bff-normalize";

describe("normalizeSuccessPayload", () => {
  it("coerces model1/model2 underscore labels and 0-100 confidences before computing predictions", () => {
    const normalized = normalizeSuccessPayload({
      model1: {
        label: "Pneumonia_Bacteria",
        confidence: 87,
        probabilities: {
          Normal: 0.05,
          Pneumonia_Bacteria: 0.87,
          Pneumonia_Virus: 0.08,
        },
      },
      model2: {
        label: "Lung_Opacity",
        confidence: 64,
        probabilities: {
          Normal: 0.2,
          Lung_Opacity: 0.64,
          Viral_Pneumonia: 0.16,
        },
      },
    });

    expect(normalized).not.toBeNull();
    expect(normalized?.success).toBe(true);
    expect(normalized?.predictions).toEqual({
      Pneumonia: 0.87,
      "Lung Opacity": 0.64,
      "COVID-19": 0,
    });
    expect((normalized?.model1 as Record<string, unknown>).label).toBe("Pneumonia-Bacteria");
    expect((normalized?.model1 as Record<string, unknown>).confidence).toBe(0.87);
    expect((normalized?.model2 as Record<string, unknown>).label).toBe("Lung Opacity");
    expect((normalized?.model2 as Record<string, unknown>).confidence).toBe(0.64);
    expect((normalized?.model2 as Record<string, unknown>).input_type).toBe("vision");
  });

  it("unwraps nested data payload, maps legacy stage keys, gate_result, and requires_clinical_qa", () => {
    const normalized = normalizeSuccessPayload({
      data: {
        stage1: {
          label: "Pneumonia_Virus",
          confidence: "72",
          gradcam: "data:image/png;base64,QUJDRA==",
        },
        model6_vision_h5: {
          prediction: "Viral_Pneumonia",
          confidence: 0.68,
          status: "success",
        },
        copd_screening: {
          prediction: "High COPD Risk",
          confidence: 0.77,
          status: "success",
        },
        gate_result: "positive",
        requires_clinical_qa: true,
        timing_ms: {
          stage1: 120,
          stage2: 200,
          stage3: 50,
          stage4: 80,
          total: 450,
        },
      },
    });

    expect(normalized).not.toBeNull();
    expect(normalized?.requires_questionnaire).toBe(true);
    expect(normalized?.gate).toEqual({ route: "continue", reason: "positive_detected" });
    expect((normalized?.gradcam as Record<string, unknown>).heatmap_base64).toBe("QUJDRA==");
    expect((normalized?.model2 as Record<string, unknown>).input_type).toBe("vision");
    expect((normalized?.model6 as Record<string, unknown>).input_type).toBe("tabular");
    expect(normalized?.stage1).toBeUndefined();
    expect(normalized?.model6_vision_h5).toBeUndefined();
    expect(normalized?.timing_ms).toEqual({
      model1: 120,
      model2: 200,
      model3: 50,
      model4: 80,
      total: 450,
    });
  });

  it("flattens nested DenseNet model3 prediction and falls back to placeholder heatmap + missing provenance warning", () => {
    const normalized = normalizeSuccessPayload({
      model3: {
        model_name: "DenseNet-121",
        prediction: {
          class_name: "COVID-19",
          confidence_score: 91,
        },
        probabilities: {
          Normal: 0.05,
          Pneumonia: 0.04,
          "COVID-19": 0.91,
        },
      },
      llm_evaluation: {
        status: "success",
        textByLocale: {
          en: "English overview",
          zh_Hant: "繁體中文說明",
        },
      },
    });

    expect(normalized).not.toBeNull();
    const m3 = normalized?.model3 as Record<string, unknown>;
    expect(m3.prediction).toBe("COVID-19");
    expect(m3.confidence).toBe(0.91);

    const gradcam = normalized?.gradcam as Record<string, unknown>;
    expect(typeof gradcam.heatmap_base64).toBe("string");
    expect((gradcam.heatmap_base64 as string).length).toBeGreaterThan(10);

    const llm = normalized?.llm_evaluation as Record<string, unknown>;
    expect(llm.text).toBe("English overview");
    expect(llm.text_by_locale).toEqual({
      en: "English overview",
      "zh-Hant": "繁體中文說明",
    });

    const warnings = normalized?.warnings as Array<{ code?: string }>;
    expect(warnings.some((w) => w.code === "missing_provenance")).toBe(true);
  });
});
