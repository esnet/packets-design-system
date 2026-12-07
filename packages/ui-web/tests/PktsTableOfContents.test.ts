import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const SECTIONS = JSON.stringify([
  { href: "#intro", children: "Introduction" },
  { href: "#setup", children: "Setup", active: true },
  { href: "#usage", children: "Usage" },
]);

test.describe("PktsTableOfContents snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsTableOfContents-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:240px;">
          <pkts-table-of-contents sections='${SECTIONS}'></pkts-table-of-contents>
        </div>`));
      await page.waitForSelector("pkts-table-of-contents");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTableOfContents-default-${theme}.png`);
    });

    test(`PktsTableOfContents-custom-title-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:240px;">
          <pkts-table-of-contents title="On This Page" sections='${SECTIONS}'></pkts-table-of-contents>
        </div>`));
      await page.waitForSelector("pkts-table-of-contents");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTableOfContents-custom-title-${theme}.png`);
    });
  });
});

test.describe("PktsTableOfContents behavior", () => {
  test("renders section links", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-table-of-contents sections='${SECTIONS}'></pkts-table-of-contents>`));
    await page.waitForSelector("pkts-table-of-contents");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-table-of-contents li")).toHaveCount(3);
  });

  test("active section gets active class", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-table-of-contents sections='${SECTIONS}'></pkts-table-of-contents>`));
    await page.waitForSelector("pkts-table-of-contents");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-table-of-contents li.active")).toHaveCount(1);
    await expect(page.locator("pkts-table-of-contents li.active a")).toContainText("Setup");
  });

  test("default title is 'Table of Contents'", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-table-of-contents sections='${SECTIONS}'></pkts-table-of-contents>`));
    await page.waitForSelector("pkts-table-of-contents");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-table-of-contents h6")).toHaveText("Table of Contents");
  });
});
