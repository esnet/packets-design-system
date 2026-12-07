import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsCaption snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsCaption-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;">
          <table><pkts-caption>Photo by ESNET</pkts-caption></table>
        </div>`));
      await page.waitForSelector("pkts-caption");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCaption-default-${theme}.png`);
    });

    test(`PktsCaption-with-label-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;">
          <table><pkts-caption label="Figure 1">A descriptive caption here.</pkts-caption></table>
        </div>`));
      await page.waitForSelector("pkts-caption");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCaption-with-label-${theme}.png`);
    });

    test(`PktsCaption-italic-left-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;">
          <table><pkts-caption italic align="left">Italic left-aligned caption</pkts-caption></table>
        </div>`));
      await page.waitForSelector("pkts-caption");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCaption-italic-left-${theme}.png`);
    });

    test(`PktsCaption-caps-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;">
          <table><pkts-caption caps>Caps caption text</pkts-caption></table>
        </div>`));
      await page.waitForSelector("pkts-caption");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCaption-caps-${theme}.png`);
    });
  });
});

test.describe("PktsCaption behavior", () => {
  test("renders a caption element", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<table><pkts-caption>Test</pkts-caption></table>`));
    await page.waitForSelector("pkts-caption");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-caption caption")).toHaveCount(1);
  });

  test("label attribute renders a strong.caption-label", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<table><pkts-caption label="Fig 1">Text</pkts-caption></table>`));
    await page.waitForSelector("pkts-caption");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-caption .caption-label")).toHaveText("Fig 1");
  });

  test("italic adds italic class to caption", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<table><pkts-caption italic>Text</pkts-caption></table>`));
    await page.waitForSelector("pkts-caption");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-caption caption")).toHaveClass(/italic/);
  });
});
