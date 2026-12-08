import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildCodeBlock(opts: { comment?: boolean } = {}): string {
  const { comment = false } = opts;
  return `
    <div id="container" style="padding:16px;width:420px;">
      <div class="pkts-code-block${comment ? " comment" : ""}">
        <div class="pkts-code-block-top">
          <span class="pkts-code-block-lang-chip">javascript</span>
          <button type="button" aria-label="Copy code">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="14" height="14" x="8" y="8" rx="2" ry="2"/><path d="M4 16c-1.1 0-2-.9-2-2V4c0-1.1.9-2 2-2h10c1.1 0 2 .9 2 2"/></svg>
          </button>
        </div>
        <pre><code>const greeting = "Hello, world!";\nconsole.log(greeting);</code></pre>
      </div>
    </div>`;
}

test.describe("Pkts CodeBlock CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`code-block-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildCodeBlock()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`code-block-default-${theme}.png`);
    });

    test(`code-block-comment-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildCodeBlock({ comment: true })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`code-block-comment-${theme}.png`);
    });
  });
});
