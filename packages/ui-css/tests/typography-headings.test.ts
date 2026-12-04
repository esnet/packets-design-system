import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Headings", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-header`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container" style="display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: repeat(6, auto); gap: 2rem;">
                    <h1>Heading 1</h1>
                    <h1 class="accent">Heading 1</h1>
                    <h1 class="accent2">Heading 1</h1>

                    <h2>Heading 2</h2>
                    <h2 class="accent">Heading 2</h2>
                    <h2 class="accent2">Heading 2</h2>

                    <h3>Heading 3</h3>
                    <h3 class="accent">Heading 3</h3>
                    <h3 class="accent2">Heading 3</h3>

                    <h4>Heading 4</h4>
                    <h4 class="accent">Heading 4</h4>
                    <h4 class="accent2">Heading 4</h4>

                    <h5>Heading 5</h5>
                    <h5 class="accent">Heading 5</h5>
                    <h5 class="accent2">Heading 5</h5>

                    <h6>Heading 6</h6>
                    <h6 class="accent">Heading 6</h6>
                    <h6 class="accent2">Heading 6</h6>
                </div>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-header-${theme}.png`,
      );
    });
  });
});
