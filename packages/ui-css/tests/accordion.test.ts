import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildAccordion(opts: { open?: boolean; variant?: string; footer?: string } = {}): string {
  const { open = false, variant = "", footer = "" } = opts;
  const variantClass = variant ? ` pkts-${variant}` : "";
  const contentClass = open ? "" : " pkts-hidden";
  return `
    <div id="container" style="padding:16px;width:400px;">
      <div class="pkts-accordion${variantClass}">
        <div class="pkts-accordion-header">
          <button type="button" class="pkts-icon-button pkts-simple pkts-accordion-chevron-button" aria-label="${open ? "Collapse" : "Expand"} Section">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="${open ? "m6 9 6 6 6-6" : "m9 18 6-6-6-6"}"/></svg>
          </button>
          <button type="button" class="pkts-accordion-open-btn" aria-expanded="${open}">
            <span class="pkts-accordion-header-label">Section Header</span>
          </button>
        </div>
        <div class="pkts-accordion-content${contentClass}">
          <p style="padding:16px;">Accordion body content goes here.</p>
        </div>
        ${footer ? `<div class="pkts-accordion-footer"><span>${footer}</span></div>` : ""}
      </div>
    </div>`;
}

test.describe("Pkts Accordion CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`accordion-closed-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildAccordion()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`accordion-closed-${theme}.png`);
    });

    test(`accordion-open-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildAccordion({ open: true })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`accordion-open-${theme}.png`);
    });

    test(`accordion-branded-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildAccordion({ open: true, variant: "branded" })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`accordion-branded-${theme}.png`);
    });
  });
});
