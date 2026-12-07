import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

// FormControl registers as pkts-form-input-{type}, not pkts-form-control.

test.describe("PktsFormControl snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsFormControl-text-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-form-input-text label="Username" name="username" placeholder="Enter username"></pkts-form-input-text>
        </div>`));
      await page.waitForSelector("pkts-form-input-text");
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsFormControl-text-${theme}.png`);
    });

    test(`PktsFormControl-email-error-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-form-input-email label="Email" name="email" error="Invalid email address"></pkts-form-input-email>
        </div>`));
      await page.waitForSelector("pkts-form-input-email");
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsFormControl-email-error-${theme}.png`);
    });
  });
});

test.describe("PktsFormControl behavior", () => {
  test("renders an input row wrapper with label", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-form-input-text label="Name" name="name"></pkts-form-input-text>`));
    await page.waitForSelector("pkts-form-input-text");
    await page.waitForTimeout(300);
    await expect(page.locator("pkts-form-input-text .pkts-input-row")).toHaveCount(1);
  });

  test("label attribute is rendered", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-form-input-text label="My Label" name="field"></pkts-form-input-text>`));
    await page.waitForSelector("pkts-form-input-text");
    await page.waitForTimeout(300);
    await expect(page.locator("pkts-form-input-text .pkts-input-label")).toContainText("My Label");
  });
});
