import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildChipGroup(chips: string[]): string {
  const chipHtml = chips.map((label) => `<div class="pkts-chip">${label}</div>`).join("");
  return `
    <div id="container" style="padding:16px;max-width:400px;">
      <div class="pkts-chip-group">${chipHtml}</div>
    </div>`;
}

test.describe("Pkts ChipGroup CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`chip-group-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildChipGroup(["Alpha", "Beta", "Gamma"])));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`chip-group-default-${theme}.png`);
    });

    test(`chip-group-wrapping-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildChipGroup(["One", "Two", "Three", "Four", "Five", "Six"])));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`chip-group-wrapping-${theme}.png`);
    });
  });
});
