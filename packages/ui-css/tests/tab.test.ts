import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildTabs(opts: { branded?: boolean } = {}): string {
  const { branded = false } = opts;
  const tabClass = branded ? " pkts-branded" : "";
  return `
    <div id="container" style="padding:16px;width:400px;">
      <div style="display:flex;gap:0;border-bottom:1px solid #ccc;">
        <div class="pkts-tab pkts-active${tabClass}"><a href="#">Overview</a></div>
        <div class="pkts-tab${tabClass}"><a href="#">Details</a></div>
        <div class="pkts-tab${tabClass}"><a href="#">History</a></div>
      </div>
    </div>`;
}

test.describe("Pkts Tab CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`tab-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTabs()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tab-default-${theme}.png`);
    });

    test(`tab-branded-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildTabs({ branded: true })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`tab-branded-${theme}.png`);
    });
  });
});
