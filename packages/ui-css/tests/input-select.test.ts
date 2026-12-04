import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildSelect(opts: {
  classes?: string;
  placeholder?: string;
  value?: string;
  open?: boolean;
}): string {
  const { classes = "", placeholder = "Select…", value = "", open = false } = opts;
  const dropdownClass = open ? " pkts-open" : "";

  return `
    <div id="container" style="padding: 8px; width: 280px; padding-bottom: ${open ? "180px" : "8px"};">
      <div class="pkts-input-select${classes}">
        <div class="pkts-input-select-input-box">
          <input
            type="search"
            class="pkts-input-select-search"
            placeholder="${placeholder}"
            value="${value}"
            aria-expanded="${open}"
          />
          <button type="button" class="pkts-icon-button pkts-simple pkts-input-select-action" aria-label="Show options">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
        <div class="pkts-input-select-dropdown${dropdownClass}" role="listbox" ${open ? "" : 'inert aria-hidden="true"'}>
          ${open ? `
            <div class="pkts-input-select-option" role="option" aria-selected="false">
              <span class="pkts-input-select-option-label">Option A</span>
            </div>
            <div class="pkts-input-select-option pkts-selected" role="option" aria-selected="true">
              <span class="pkts-input-select-option-label">Option B</span>
            </div>
            <div class="pkts-input-select-option" role="option" aria-selected="false">
              <span class="pkts-input-select-option-label">Option C</span>
            </div>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

test.describe("Pkts InputSelect CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-select-default-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildSelect({}));
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-default-${theme}.png`,
      );
    });

    test(`input-select-branded-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildSelect({ classes: " pkts-branded" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-branded-${theme}.png`,
      );
    });

    test(`input-select-error-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildSelect({ classes: " pkts-error" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-error-${theme}.png`,
      );
    });

    test(`input-select-disabled-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildSelect({ classes: " pkts-disabled" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-disabled-${theme}.png`,
      );
    });

    test(`input-select-open-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildSelect({ open: true }));
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-open-${theme}.png`,
      );
    });

    test(`input-select-with-value-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildSelect({ value: "Option B" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-with-value-${theme}.png`,
      );
    });
  });
});
