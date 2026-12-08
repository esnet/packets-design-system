import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts InputLabel CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-label-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;display:flex;flex-direction:column;gap:12px;width:300px;">
          <div class="pkts-input-label">
            <span class="pkts-input-label-text">Default label</span>
            <div class="pkts-input-text"><input type="text" placeholder="Input" /></div>
          </div>
          <div class="pkts-input-label">
            <span class="pkts-input-label-text pkts-disabled">Disabled label</span>
            <div class="pkts-input-text pkts-disabled"><input type="text" placeholder="Disabled" disabled /></div>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`input-label-default-${theme}.png`);
    });
  });
});
