import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsInputRow snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputRow-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-row label="Username">
            <pkts-input-text placeholder="Enter username"></pkts-input-text>
          </pkts-input-row>
        </div>`));
      await page.waitForSelector("pkts-input-row");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputRow-default-${theme}.png`);
    });

    test(`PktsInputRow-required-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-row label="Email" required>
            <pkts-input-email placeholder="you@example.com"></pkts-input-email>
          </pkts-input-row>
        </div>`));
      await page.waitForSelector("pkts-input-row");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputRow-required-${theme}.png`);
    });

    test(`PktsInputRow-error-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-row label="Password" error-message="Password is too short">
            <pkts-input-text error placeholder="Password"></pkts-input-text>
          </pkts-input-row>
        </div>`));
      await page.waitForSelector("pkts-input-row");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputRow-error-${theme}.png`);
    });

    test(`PktsInputRow-label-left-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-input-row label="Name" label-placement="left">
            <pkts-input-text placeholder="Enter name"></pkts-input-text>
          </pkts-input-row>
        </div>`));
      await page.waitForSelector("pkts-input-row");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputRow-label-left-${theme}.png`);
    });
  });
});

test.describe("PktsInputRow behavior", () => {
  test("label text is rendered", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-input-row label="My Field">
        <pkts-input-text></pkts-input-text>
      </pkts-input-row>`));
    await page.waitForSelector("pkts-input-row");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-row .pkts-input-label")).toContainText("My Field");
  });

  test("error-message renders in footer", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-input-row label="Field" error-message="Something went wrong">
        <pkts-input-text></pkts-input-text>
      </pkts-input-row>`));
    await page.waitForSelector("pkts-input-row");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-row .pkts-error")).toContainText("Something went wrong");
  });

  test("required renders 'Required' in footer", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-input-row label="Field" required>
        <pkts-input-text></pkts-input-text>
      </pkts-input-row>`));
    await page.waitForSelector("pkts-input-row");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-row .input-message")).toContainText("Required");
  });
});
