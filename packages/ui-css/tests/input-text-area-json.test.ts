import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildJsonTextarea(status?: "valid" | "invalid"): string {
  const statusClass = status ? ` pkts-input-text-area-json__status--${status}` : "";
  const statusText = status === "valid" ? "Valid JSON" : status === "invalid" ? "Invalid JSON" : "";
  return `
    <div id="container" style="padding:16px;width:360px;">
      <div class="pkts-input-text-area">
        <textarea rows="5" placeholder='{"key": "value"}'>${status === "valid" ? '{"foo": "bar"}' : status === "invalid" ? "{bad json}" : ""}</textarea>
        <div class="pkts-input-text-area-json__toolbar">
          <span class="pkts-input-text-area-json__status${statusClass}">${statusText}</span>
          <button type="button" class="pkts-input-text-area-json__format-btn" ${status !== "valid" ? "disabled" : ""}>Format JSON</button>
        </div>
      </div>
    </div>`;
}

test.describe("Pkts InputTextAreaJson CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-text-area-json-empty-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildJsonTextarea()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-text-area-json-empty-${theme}.png`);
    });

    test(`input-text-area-json-valid-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildJsonTextarea("valid")));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-text-area-json-valid-${theme}.png`);
    });

    test(`input-text-area-json-invalid-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildJsonTextarea("invalid")));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-text-area-json-invalid-${theme}.png`);
    });
  });
});
