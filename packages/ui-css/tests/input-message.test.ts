import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts InputMessage CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-message-variants-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;display:flex;flex-direction:column;gap:8px;width:320px;">
          <div class="pkts-input-row">
            <div class="pkts-input-row-footer">
              <span class="input-message pkts-error">Error: This field is required</span>
            </div>
          </div>
          <div class="pkts-input-row">
            <div class="pkts-input-row-footer">
              <span class="input-message pkts-success">Success: Saved successfully</span>
            </div>
          </div>
          <div class="pkts-input-row">
            <div class="pkts-input-row-footer">
              <span class="input-message pkts-warning">Warning: Check this value</span>
            </div>
          </div>
          <div class="pkts-input-row">
            <div class="pkts-input-row-footer">
              <span class="input-message">Required</span>
            </div>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-message-variants-${theme}.png`);
    });
  });
});
