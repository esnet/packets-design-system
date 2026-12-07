import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsTooltip snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsTooltip-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:48px;width:300px;">
          <pkts-tooltip description="Helpful tooltip text"></pkts-tooltip>
        </div>`));
      await page.waitForSelector("pkts-tooltip");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTooltip-default-${theme}.png`);
    });
  });
});

test.describe("PktsTooltip behavior", () => {
  test("renders an anchor trigger element", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-tooltip description="Info"></pkts-tooltip>`));
    await page.waitForSelector("pkts-tooltip");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-tooltip .pkts-tooltip-anchor")).toHaveCount(1);
  });

  test("popup is hidden by default", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-tooltip description="Info"></pkts-tooltip>`));
    await page.waitForSelector("pkts-tooltip");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-tooltip .pkts-tooltip-popup")).toHaveClass(/pkts-hidden/);
  });

  test("description is rendered in the popup", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-tooltip description="Helpful text here"></pkts-tooltip>`));
    await page.waitForSelector("pkts-tooltip");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-tooltip .pkts-tooltip-popup")).toContainText("Helpful text here");
  });
});
