import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

test.describe("RichText / Body", () => {
  const themes = ["light", "dark"] as const;

  themes.forEach((theme) => {
    test(`${theme}-body`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `
                <div id="container" style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.5rem;">
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        No highlight
                        <span>Span text</span>
                        <strong>Bold text</strong>
                        <del>Strikethrough text</del>
                        <em>Italics text</em>
                        <hr>
                        <span class="body2">Span text</span>
                        <strong class="body2">Bold text</strong>
                        <del class="body2">Strikethrough text</del>
                        <em class="body2">Italics text</em>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        Blue Highlight
                        <span class="highlight">Span text</span>
                        <strong class="highlight">Bold text</strong>
                        <del class="highlight">Strikethrough text</del>
                        <em class="highlight">Italics text</em>
                        <hr>
                        <span class="body2 highlight">Span text</span>
                        <strong class="body2 highlight">Bold text</strong>
                        <del class="body2 highlight">Strikethrough text</del>
                        <em class="body2 highlight">Italics text</em>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        Yellow Highlight
                        <span class="highlight-yellow">Span text</span>
                        <strong class="highlight-yellow">Bold text</strong>
                        <del class="highlight-yellow">Strikethrough text</del>
                        <em class="highlight-yellow">Italics text</em>
                        <hr>
                        <span class="body2 highlight-yellow">Span text</span>
                        <strong class="body2 highlight-yellow">Bold text</strong>
                        <del class="body2 highlight-yellow">Strikethrough text</del>
                        <em class="body2 highlight-yellow">Italics text</em>
                    </div>
                    <div style="display: flex; flex-direction: column; gap: 1rem;">
                        Pink Highlight
                        <span class="highlight-pink">Span text</span>
                        <strong class="highlight-pink">Bold text</strong>
                        <del class="highlight-pink">Strikethrough text</del>
                        <em class="highlight-pink">Italics text</em>
                        <hr>
                        <span class="body2 highlight-pink">Span text</span>
                        <strong class="body2 highlight-pink">Bold text</strong>
                        <del class="body2 highlight-pink">Strikethrough text</del>
                        <em class="body2 highlight-pink">Italics text</em>
                    </div>
                </div>
            `,
      );
      await page.setContent(html);
      await expect(page.locator("#container")).toHaveScreenshot(
        `body-richtext-${theme}.png`,
      );
    });
  });
});
