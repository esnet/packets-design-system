import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildTooltip(opts: { position?: string; visible?: boolean } = {}): string {
  const { position = "top-right", visible = false } = opts;
  return `
    <div id="container" style="padding:64px;width:300px;">
      <div class="pkts-tooltip pkts-position-${position}">
        <div class="pkts-tooltip-anchor">
          <button type="button" class="pkts-icon-button pkts-simple" aria-label="Help">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><path d="M12 17h.01"/></svg>
          </button>
        </div>
        <div class="pkts-tooltip-popup${visible ? "" : " pkts-hidden"}">
          <p>Helpful tooltip description text.</p>
        </div>
      </div>
    </div>`;
}

test.describe("Pkts Tooltip CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`tooltip-hidden-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTooltip()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tooltip-hidden-${theme}.png`);
    });

    test(`tooltip-visible-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTooltip({ visible: true })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tooltip-visible-${theme}.png`);
    });

    test(`tooltip-bottom-right-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTooltip({ position: "bottom-right", visible: true })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tooltip-bottom-right-${theme}.png`);
    });
  });
});
