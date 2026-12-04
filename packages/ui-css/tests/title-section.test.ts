import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts TitleSection CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`title-section-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <div class="pkts-title-section">
            <h1 class="title"><span class="title-text">Page Title</span></h1>
            <h4 class="subtitle"><span class="subtitle-text">A descriptive subtitle</span></h4>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`title-section-default-${theme}.png`);
    });

    test(`title-section-horizontal-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <div class="pkts-title-section horizontal">
            <h1 class="title"><span class="title-text">Horizontal</span></h1>
            <h4 class="subtitle"><span class="subtitle-text">Side by side</span></h4>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`title-section-horizontal-${theme}.png`);
    });

    test(`title-section-background-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <div class="pkts-title-section background">
            <h1 class="title"><span class="title-text">With Background</span></h1>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`title-section-background-${theme}.png`);
    });
  });
});
