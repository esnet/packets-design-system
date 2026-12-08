import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts InputDatePicker CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-date-picker-date-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;">
          <pkts-input-date-picker type="date" value="2024-06-15"></pkts-input-date-picker>
        </div>`));
      await page.waitForTimeout(400);
      await expect(page.locator("#container")).toHaveScreenshot(`input-date-picker-date-${theme}.png`);
    });
  });
});
