import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Code Block", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-code-block`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container" style="display: flex; flex-direction: column; gap: 1rem; max-width: 480px;">
                    <div class="pkts-code-block">
                        <div class="pkts-code-block-top">
                            <span class="pkts-code-block-lang-chip">js</span>
                        </div>
                        <code>const greeting = "Hello, world!";\nconsole.log(greeting);</code>
                    </div>
                    <div class="pkts-code-block comment">
                        <div class="pkts-code-block-top">
                            <span class="pkts-code-block-lang-chip">js</span>
                        </div>
                        <code>// This entire block is a comment\n// explaining something important</code>
                    </div>
                </div>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `richtext-code-block-${theme}.png`,
      );
    });
  });
});
