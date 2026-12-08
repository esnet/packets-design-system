import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Footer", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-footer`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <footer id="container">Footer text. Copyright text.</footer>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-footer-${theme}.png`,
      );
    });
  });
});
