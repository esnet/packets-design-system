import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsInputTextAreaJson snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputTextAreaJson-empty-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-text-area-json placeholder='{"key": "value"}'></pkts-input-text-area-json>
        </div>`));
      await page.waitForSelector("pkts-input-text-area-json");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputTextAreaJson-empty-${theme}.png`);
    });
  });
});

test.describe("PktsInputTextAreaJson behavior", () => {
  test("renders a textarea", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area-json></pkts-input-text-area-json>`));
    await page.waitForSelector("pkts-input-text-area-json");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-text-area-json textarea")).toHaveCount(1);
  });

  test("renders a Format JSON button", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area-json></pkts-input-text-area-json>`));
    await page.waitForSelector("pkts-input-text-area-json");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-text-area-json .pkts-input-text-area-json__format-btn")).toHaveCount(1);
  });

  test("valid JSON input shows valid status", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area-json></pkts-input-text-area-json>`));
    await page.waitForSelector("pkts-input-text-area-json");
    await page.waitForTimeout(200);
    await page.locator("pkts-input-text-area-json textarea").fill('{"foo": "bar"}');
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-input-text-area-json .pkts-input-text-area-json__status")).toHaveClass(/valid/);
  });

  test("invalid JSON input shows invalid status", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area-json></pkts-input-text-area-json>`));
    await page.waitForSelector("pkts-input-text-area-json");
    await page.waitForTimeout(200);
    await page.locator("pkts-input-text-area-json textarea").fill("{bad json}");
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-input-text-area-json .pkts-input-text-area-json__status")).toHaveClass(/invalid/);
  });
});
