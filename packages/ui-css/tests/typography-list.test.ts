import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / List", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-list`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <ol id="container">
                    <li>First item in ordered list</li>
                    <li>
                        Second item in ordered list
                        <ul>
                            <li>First item in nested ordered list</li>
                            <li>Second item in nested ordered list</li>
                        </ul>
                    </li>
                    <li>Third item in ordered list</li>
                </ol>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-list-${theme}.png`,
      );
    });
  });
});
