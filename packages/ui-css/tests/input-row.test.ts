import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const PLACEMENTS = ["top", "left", "right", "bottom"] as const;

function buildInputRow(placement: string, error?: string): string {
  return `
    <div id="container" style="padding:16px;width:400px;">
      <div class="pkts-input-row pkts-label-${placement}">
        <div class="pkts-input-label">
          <span class="pkts-input-label-text">Label</span>
        </div>
        <div class="pkts-input-text" style="flex:1;"><input type="text" placeholder="Input" /></div>
        ${error ? `<div class="pkts-input-row-footer"><span class="input-message pkts-error">${error}</span></div>` : ""}
      </div>
    </div>`;
}

test.describe("Pkts InputRow CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    PLACEMENTS.forEach((placement) => {
      test(`input-row-${placement}-${theme}`, async ({ page }) => {
        await page.setContent(createCSSTestHTML(theme, buildInputRow(placement)));
        await page.waitForTimeout(100);
        await expect(page.locator("#container")).toHaveScreenshot(`input-row-${placement}-${theme}.png`);
      });
    });

    test(`input-row-with-error-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildInputRow("top", "This field is required")));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-row-with-error-${theme}.png`);
    });
  });
});
