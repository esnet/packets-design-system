import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsModule snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsModule-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-module>
            <p>Module body content goes here.</p>
          </pkts-module>
        </div>`));
      await page.waitForSelector("pkts-module");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsModule-default-${theme}.png`);
    });

    test(`PktsModule-with-title-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-module title="Section Title">
            <p>Content under a titled module.</p>
          </pkts-module>
        </div>`));
      await page.waitForSelector("pkts-module");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsModule-with-title-${theme}.png`);
    });

    test(`PktsModule-surface-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:360px;">
          <pkts-module title="Surface Module" surface>
            <p>Module with surface background.</p>
          </pkts-module>
        </div>`));
      await page.waitForSelector("pkts-module");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsModule-surface-${theme}.png`);
    });
  });
});

test.describe("PktsModule behavior", () => {
  test("renders a section element", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-module><p>Content</p></pkts-module>`));
    await page.waitForSelector("pkts-module");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-module section.pkts-module")).toHaveCount(1);
  });

  test("title attribute renders an h6", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-module title="My Module"><p>Content</p></pkts-module>`));
    await page.waitForSelector("pkts-module");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-module h6.title")).toHaveText("My Module");
  });

  test("surface attribute adds surface class", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-module surface><p>Content</p></pkts-module>`));
    await page.waitForSelector("pkts-module");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-module section")).toHaveClass(/surface/);
  });
});
