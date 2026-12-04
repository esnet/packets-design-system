import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Code", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-inline-code`, async ({ page }) => {
      const code = String.raw`console.log("For inline code, use the &lt;code&gt; tag. For blocks, use PktsCodeBlock.")`;
      const html = createCSSTestHTML(
        theme,
        `
                <code id="container">${code}</code>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-code-${theme}.png`,
      );
    });
  });
});
