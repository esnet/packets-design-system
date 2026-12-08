import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildMultiSelect(opts: {
  classes?: string;
  chips?: string[];
  open?: boolean;
}): string {
  const { classes = "", chips = [], open = false } = opts;
  const dropdownClass = open ? " pkts-open" : "";

  const chipHtml = chips
    .map(
      (label) =>
        `<pkts-chip deletable style="display:inline-flex;align-items:center;gap:4px;padding:2px 8px;border-radius:999px;border:1px solid #ccc;font-size:14px;">${label}</pkts-chip>`,
    )
    .join("");

  return `
    <div id="container" style="padding: 8px; width: 320px; padding-bottom: ${open ? "220px" : "8px"};">
      <div class="pkts-input-select-multi${classes}">
        <div class="pkts-input-select-multi-input-box">
          <div class="pkts-chip-group pkts-input-select-multi-chips-wrapper" style="display:flex;flex-wrap:wrap;gap:4px;">
            ${chipHtml}
          </div>
          <input
            type="text"
            class="pkts-input-select-multi-search"
            placeholder="${chips.length === 0 ? "Select options…" : ""}"
            aria-expanded="${open}"
          />
          <button type="button" class="pkts-input-select-multi-action" aria-label="${open ? "Hide options" : "Show options"}">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
          </button>
        </div>
        <div class="pkts-input-select-multi-dropdown${dropdownClass}" role="listbox" aria-multiselectable="true" ${open ? "" : 'inert aria-hidden="true"'}>
          ${open ? `
            <span class="pkts-input-select-multi-result-info">Showing all results. Type in the input above to search results.</span>
            <div class="pkts-input-select-multi-dropdown-options">
              <div class="pkts-input-option pkts-selected" role="option" aria-selected="true">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20 6 9 17l-5-5"/></svg>
                <span class="pkts-input-option-label">Option A</span>
              </div>
              <div class="pkts-input-option" role="option" aria-selected="false">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>
                <span class="pkts-input-option-label">Option B</span>
              </div>
              <div class="pkts-input-option" role="option" aria-selected="false">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect width="18" height="18" x="3" y="3" rx="2"/></svg>
                <span class="pkts-input-option-label">Option C</span>
              </div>
            </div>
          ` : ""}
        </div>
      </div>
    </div>
  `;
}

test.describe("Pkts InputSelectMulti CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-select-multi-empty-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildMultiSelect({}));
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-multi-empty-${theme}.png`,
      );
    });

    test(`input-select-multi-with-chips-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildMultiSelect({ chips: ["Option A", "Option B"] }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-multi-with-chips-${theme}.png`,
      );
    });

    test(`input-select-multi-open-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildMultiSelect({ chips: ["Option A"], open: true }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-multi-open-${theme}.png`,
      );
    });

    test(`input-select-multi-branded-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        buildMultiSelect({ classes: " pkts-branded" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `input-select-multi-branded-${theme}.png`,
      );
    });
  });
});
