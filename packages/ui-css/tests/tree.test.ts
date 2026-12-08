import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildTree(): string {
  return `
    <div id="container" style="padding:16px;width:280px;">
      <div class="pkts-tree">
        <div class="pkts-tree-row">
          <svg class="icon chevron" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
          <svg class="icon folder" xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 20h16a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.93a2 2 0 0 1-1.66-.9l-.82-1.2A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13c0 1.1.9 2 2 2Z"/></svg>
          <span>Root Folder</span>
        </div>
        <ul class="pkts-tree-list">
          <li>
            <div class="pkts-tree-leaf">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
              <span>file-a.txt</span>
            </div>
          </li>
          <li>
            <div class="pkts-tree-leaf pkts-active">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/></svg>
              <span>readme.md</span>
            </div>
          </li>
        </ul>
      </div>
    </div>`;
}

test.describe("Pkts Tree CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`tree-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTree()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tree-default-${theme}.png`);
    });
  });
});
