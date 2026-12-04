import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Display", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-display`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container">
                    <h1 class="display">Display Text</h1>
                    <h1 class="display branded">Display Text Branded</h1>
                    <h1 class="display2">(Used in PktsTitleSection)</h1>
                    <h1 class="display2 branded">(Used in PktsTitleSection) Branded</h1>
                </div>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-display-${theme}.png`,
      );
    });
  });
});
