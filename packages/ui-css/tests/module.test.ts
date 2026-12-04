import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts Module CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`module-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <section class="pkts-module">
            <p>Module body content goes here.</p>
          </section>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`module-default-${theme}.png`);
    });

    test(`module-with-title-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <section class="pkts-module">
            <h6 class="title">Module Title</h6>
            <p>Content below the title.</p>
          </section>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`module-with-title-${theme}.png`);
    });

    test(`module-surface-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <section class="pkts-module surface">
            <h6 class="title">Surface Module</h6>
            <p>Module with surface background.</p>
          </section>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`module-surface-${theme}.png`);
    });
  });
});
