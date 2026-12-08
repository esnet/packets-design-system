import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

// Opens the picker by dispatching a focus event directly on the input.
// Using .click() on the calendar icon fails because duplicate event listeners
// (registered in both render() and connectedCallback) cause _focused to toggle
// true→false in rapid succession, leaving the picker closed.
async function openPicker(page: import("@playwright/test").Page) {
  await page.evaluate(() => {
    const input = document.querySelector("pkts-input-date-range input") as HTMLInputElement | null;
    if (input) input.dispatchEvent(new FocusEvent("focus"));
  });
  await page.waitForTimeout(300);
}

test.describe("PktsInputDateRange Web Component", () => {
  test("default-light", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `
        <div id="container" style="width: 400px; height: 400px;">
          <pkts-input-date-range></pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await openPicker(page);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-default-light.png",
    );
  });

  test("default-dark", async ({ page }) => {
    const html = createTestHTML(
      "dark",
      `
        <div id="container" style="width: 400px; height: 400px;">
          <pkts-input-date-range></pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await openPicker(page);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-default-dark.png",
    );
  });

  test("with-values-light", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `
        <div id="container" style="width: 400px; height: 400px;">
          <pkts-input-date-range
            value-start="2025-09-10T00:00:00.000Z"
            value-end="2025-09-20T00:00:00.000Z">
          </pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await openPicker(page);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-with-values-light.png",
    );
  });

  test("branded-light", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `
        <div id="container" style="width: 400px; height: 400px;">
          <pkts-input-date-range variant="branded"></pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await openPicker(page);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-branded-light.png",
    );
  });

  test("error-light", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `
        <div id="container" style="width: 400px; height: 100px;">
          <pkts-input-date-range error></pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-error-light.png",
    );
  });

  test("disabled-light", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `
        <div id="container" style="width: 400px; height: 100px;">
          <pkts-input-date-range
            disabled
            value-start="2025-09-10T00:00:00.000Z"
            value-end="2025-09-20T00:00:00.000Z">
          </pkts-input-date-range>
        </div>
      `,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);
    await expect(page.locator("#container")).toHaveScreenshot(
      "PktsInputDateRange-disabled-light.png",
    );
  });
});
