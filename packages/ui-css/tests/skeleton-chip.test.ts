import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts SkeletonChip CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`skeleton-chip-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;display:flex;gap:8px;">
          <div class="pkts-skeleton-chip"></div>
          <div class="pkts-skeleton-chip" style="width:80px;"></div>
          <div class="pkts-skeleton-chip" style="width:48px;"></div>
        </div>`));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`skeleton-chip-default-${theme}.png`);
    });
  });
});
