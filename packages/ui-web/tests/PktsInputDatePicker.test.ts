import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsInputDatePicker snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputDatePicker-date-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-date-picker type="date" value="2024-06-15"></pkts-input-date-picker>
        </div>`));
      await page.waitForSelector("pkts-input-date-picker");
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputDatePicker-date-${theme}.png`);
    });

    test(`PktsInputDatePicker-time-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-input-date-picker type="time" value="2024-06-15T10:30:00.000Z"></pkts-input-date-picker>
        </div>`));
      await page.waitForSelector("pkts-input-date-picker");
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsInputDatePicker-time-${theme}.png`);
    });
  });
});

test.describe("PktsInputDatePicker behavior", () => {
  test("type=date renders a date picker", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-date-picker type="date"></pkts-input-date-picker>`));
    await page.waitForSelector("pkts-input-date-picker");
    await page.waitForTimeout(300);
    await expect(page.locator("pkts-input-date-picker .pkts-input-date-picker")).toHaveCount(1);
  });

  test("type=time renders a time picker", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-date-picker type="time"></pkts-input-date-picker>`));
    await page.waitForSelector("pkts-input-date-picker");
    await page.waitForTimeout(300);
    await expect(page.locator("pkts-input-date-picker .pkts-input-date-picker-time")).toHaveCount(1);
  });
});
