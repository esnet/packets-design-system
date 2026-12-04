import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("Pkts InputDate CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`input-date-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, `
        <div id="container" style="padding:16px;width:280px;">
          <pkts-input-date></pkts-input-date>
        </div>`));
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`input-date-default-${theme}.png`);
    });
  });
});
