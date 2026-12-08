import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Link", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-anchor`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container" style="display: flex; flex-direction: column;">
                    <a href="/">Example Link (default), (${theme})</a>
                    <a href="/" data-testid="hover">Example Link (hover), (${theme})</a>
                    <a href="/" data-testid="focus">Example Link (focus), (${theme})</a>
                    <a>Example Link (inactive), (${theme})</a>
                </div>
            `,
      );
      await page.setContent(html);
      await page.locator('[data-testid="hover"]').hover();
      await page.locator('[data-testid="focus"]').focus();
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-anchor-${theme}.png`,
      );
    });
  });
});
