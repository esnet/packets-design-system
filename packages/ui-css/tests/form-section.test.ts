import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildFormSection(): string {
  return `
    <div id="container" style="padding:16px;width:560px;">
      <div class="pkts-form-section">
        <div class="left-col">
          <h4>Section Title</h4>
          <p>Description of what this section configures.</p>
        </div>
        <div class="form-slot">
          <div class="pkts-input-text" style="margin-bottom:12px;">
            <input type="text" placeholder="First field" />
          </div>
          <div class="pkts-input-text">
            <input type="text" placeholder="Second field" />
          </div>
        </div>
      </div>
    </div>`;
}

test.describe("Pkts FormSection CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`form-section-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildFormSection()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`form-section-default-${theme}.png`);
    });
  });
});
