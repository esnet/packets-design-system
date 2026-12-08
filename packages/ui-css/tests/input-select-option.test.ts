import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildOptions(theme: Theme): string {
  return `
    <div id="container" style="padding: 8px; width: 240px; border: 1px solid #ccc;">
      <button class="pkts-input-select-option">
        <span class="pkts-input-select-option-label">Default option</span>
      </button>
      <button class="pkts-input-select-option pkts-selected">
        <span class="pkts-input-select-option-label">Selected option</span>
      </button>
      <button class="pkts-input-select-option pkts-disabled" disabled>
        <span class="pkts-input-select-option-label">Disabled option</span>
      </button>
      <button class="pkts-input-select-option">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>
        <span class="pkts-input-select-option-label">With icon (unselected)</span>
      </button>
      <button class="pkts-input-select-option pkts-selected">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
        <span class="pkts-input-select-option-label">With icon (selected)</span>
      </button>
    </div>
  `;
}

test.describe("Pkts InputSelectOption CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-select-option-variants-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildOptions(theme));
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-option-variants-${theme}.png`,
      );
    });

    test(`input-select-option-hover-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `<div id="container" style="padding: 8px; width: 240px; border: 1px solid #ccc;">
          <button id="hover-btn" class="pkts-input-select-option">
            <span class="pkts-input-select-option-label">Hovered option</span>
          </button>
        </div>`,
      );
      await page.setContent(html);
      await page.locator("#hover-btn").hover();
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-option-hover-${theme}.png`,
      );
    });
  });
});
