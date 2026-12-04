import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts TreeLeaf CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`tree-leaf-variants-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:240px;display:flex;flex-direction:column;gap:4px;">
          <div class="pkts-tree-leaf">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
            <span>default-file.txt</span>
          </div>
          <div class="pkts-tree-leaf pkts-active">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
            <span>active-file.txt</span>
          </div>
          <div class="pkts-tree-leaf pkts-disabled">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
            <span>disabled-file.txt</span>
          </div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tree-leaf-variants-${theme}.png`);
    });
  });
});
