import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts Spacer CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`spacer-variants-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:300px;">
          <div style="background:#ccc;padding:4px;">Before vertical spacer</div>
          <div class="pkts-spacer pkts-vertical" style="height:24px;"></div>
          <div style="background:#ccc;padding:4px;">After vertical spacer</div>

          <div style="display:flex;align-items:center;margin-top:16px;">
            <div style="background:#ccc;padding:4px;">Left</div>
            <div class="pkts-spacer pkts-horizontal" style="width:24px;"></div>
            <div style="background:#ccc;padding:4px;">Right</div>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`spacer-variants-${theme}.png`);
    });
  });
});
