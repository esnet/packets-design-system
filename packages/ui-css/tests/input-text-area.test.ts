import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const VARIANTS = [
  { key: "default", classes: "" },
  { key: "branded", classes: " pkts-branded" },
  { key: "error", classes: " pkts-error" },
  { key: "disabled", classes: " pkts-disabled" },
] as const;

test.describe("Pkts InputTextArea CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key, classes }) => {
      test(`input-text-area-${key}-${theme}`, async ({ page }) => {
        await page.setContent(createCSSTestHTML(theme, `
          <div id="container" style="padding:16px;width:300px;">
            <div class="pkts-input-text-area${classes}">
              <textarea placeholder="Enter text…" ${key === "disabled" ? "disabled" : ""} rows="4"></textarea>
            </div>
          </div>`));
        await page.waitForTimeout(100);
        await expect(page.locator("#container")).toHaveScreenshot(`input-text-area-${key}-${theme}.png`);
      });
    });
  });
});
