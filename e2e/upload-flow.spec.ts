import { expect, test } from "@playwright/test";

const PLACEHOLDER_PNG_BASE64 =
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

test("upload flow: 1-click sample scan -> mocked async job polling -> /results", async ({
  page,
}) => {
  let pollCount = 0;

  await page.route("**/api/health", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ status: "ok" }),
    });
  });

  await page.route("**/api/analyze/jobs", async (route) => {
    if (route.request().method() !== "POST") {
      await route.continue();
      return;
    }
    await route.fulfill({
      status: 202,
      contentType: "application/json",
      body: JSON.stringify({
        job_id: "e2e_job_123",
        status: "queued",
      }),
    });
  });

  await page.route("**/api/analyze/jobs/e2e_job_123", async (route) => {
    pollCount += 1;
    if (pollCount === 1) {
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({
          job_id: "e2e_job_123",
          status: "running",
        }),
      });
      return;
    }

    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        job_id: "e2e_job_123",
        status: "complete",
        result: {
          success: true,
          requires_questionnaire: false,
          predictions: {
            Pneumonia: 0.84,
            "Lung Opacity": 0.62,
            "COVID-19": 0.11,
          },
          gradcam: {
            heatmap_base64: PLACEHOLDER_PNG_BASE64,
            top_prediction: "Pneumonia",
            confidence: 0.84,
          },
          gate: {
            route: "early_stop",
            reason: "positive_detected",
          },
          model1: {
            label: "Pneumonia-Bacteria",
            confidence: 0.84,
            probabilities: {
              Normal: 0.08,
              "Pneumonia-Bacteria": 0.84,
              "Pneumonia-Virus": 0.08,
            },
          },
          model3: {
            model_name: "DenseNet-121",
            prediction: "Pneumonia",
            confidence: 0.81,
            probabilities: {
              Normal: 0.12,
              Pneumonia: 0.81,
              "COVID-19": 0.07,
            },
            gradcam: PLACEHOLDER_PNG_BASE64,
          },
          model4: {
            summary: "Educational summary highlighting right lower-zone opacity.",
            recommended_actions: ["Share your official radiology report with your clinician."],
            disclaimer: "Educational use only.",
          },
          timing_ms: {
            model1: 420,
            model2: 390,
            model3: 510,
            model4: 180,
            total: 1500,
          },
          provenance: {
            run_mode: "real",
            model1: { source: "model", status: "ok" },
            model2: { source: "model", status: "skipped" },
            model3: { source: "model", status: "ok" },
            model4: { source: "rule", status: "ok" },
          },
          warnings: [],
        },
      }),
    });
  });

  await page.route("**/api/generate-questions", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        status: "success",
        source: "rules",
        educational_insights: [
          {
            id: "q1",
            title: "Understanding pneumonia patterns",
            text: "Ask your clinician how these imaging findings correlate with your symptoms.",
            finding_trigger: "Pneumonia",
            category: "overview",
          },
        ],
      }),
    });
  });

  await page.goto("/upload");

  // Step 1: Doctor gate
  await page.getByRole("button", { name: /^yes$/i }).click();

  // Step 2: Educational / privacy acknowledgment
  await page.locator("#educational-ack").click();
  await page.getByRole("button", { name: /continue to upload/i }).click();

  // Step 3: 1-click synthetic sample scan
  await page.getByTestId("sample-cxr-pneumonia").click();
  await expect(page.getByRole("button", { name: /^analyze$/i })).toBeVisible();

  // Submit -> async polling -> /results
  await page.getByRole("button", { name: /^analyze$/i }).click();
  await page.waitForURL("**/results", { timeout: 20_000 });

  expect(pollCount).toBeGreaterThanOrEqual(2);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/pneumonia/i).first()).toBeVisible();
});
