import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsTitleSection snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsTitleSection-title-only-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-title-section title="Page Title"></pkts-title-section>
        </div>`));
      await page.waitForSelector("pkts-title-section");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTitleSection-title-only-${theme}.png`);
    });

    test(`PktsTitleSection-with-subtitle-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-title-section title="Page Title" subtitle="A descriptive subtitle"></pkts-title-section>
        </div>`));
      await page.waitForSelector("pkts-title-section");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTitleSection-with-subtitle-${theme}.png`);
    });

    test(`PktsTitleSection-with-icon-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-title-section title="Network Traffic" icon="activity" icon-target="title"></pkts-title-section>
        </div>`));
      await page.waitForSelector("pkts-title-section");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTitleSection-with-icon-${theme}.png`);
    });

    test(`PktsTitleSection-horizontal-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-title-section title="Horizontal" subtitle="Side by side" direction="horizontal"></pkts-title-section>
        </div>`));
      await page.waitForSelector("pkts-title-section");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTitleSection-horizontal-${theme}.png`);
    });

    test(`PktsTitleSection-background-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:400px;">
          <pkts-title-section title="With Background" background></pkts-title-section>
        </div>`));
      await page.waitForSelector("pkts-title-section");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTitleSection-background-${theme}.png`);
    });
  });
});

test.describe("PktsTitleSection behavior", () => {
  test("title attribute renders an h1", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-title-section title="My Title"></pkts-title-section>`));
    await page.waitForSelector("pkts-title-section");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-title-section h1.title .title-text")).toHaveText("My Title");
  });

  test("subtitle attribute renders an h4", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-title-section title="T" subtitle="Sub"></pkts-title-section>`));
    await page.waitForSelector("pkts-title-section");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-title-section h4.subtitle .subtitle-text")).toHaveText("Sub");
  });

  test("icon attribute renders a pkts-icon", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-title-section title="T" icon="star" icon-target="title"></pkts-title-section>`));
    await page.waitForSelector("pkts-title-section");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-title-section pkts-icon")).toHaveCount(1);
    await expect(page.locator("pkts-title-section pkts-icon")).toHaveAttribute("name", "star");
  });
});
