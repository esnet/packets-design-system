import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts SkeletonSurface CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`skeleton-surface-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;display:flex;flex-direction:column;gap:12px;width:320px;">
          <div class="pkts-skeleton-surface" style="height:48px;"></div>
          <div class="pkts-skeleton-surface pkts-rounded" style="height:48px;"></div>
          <div class="pkts-skeleton-surface" style="height:120px;"></div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`skeleton-surface-default-${theme}.png`);
    });
  });
});
