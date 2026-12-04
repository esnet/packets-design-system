import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Caption", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-caption`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <figcaption id="container">Caption Text. Used in PktsFigure.</figcaption>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-caption-${theme}.png`,
      );
    });
  });
});
