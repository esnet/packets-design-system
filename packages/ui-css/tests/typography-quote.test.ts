import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Quote", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-quote`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container" style="display: flex; flex-direction: column; gap: 2rem; max-width: 500px;">
                    <blockquote class="block">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque ac tristique diam.
                    </blockquote>
                    <blockquote class="block branded">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit. Pellentesque ac tristique diam.
                    </blockquote>
                    <blockquote class="pull">
                        Lorem ipsum dolor sit amet, consectetur adipiscing elit.
                    </blockquote>
                    <blockquote class="pull branded">
                        <p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
                    </blockquote>
                </div>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-quote-${theme}.png`,
      );
    });
  });
});
