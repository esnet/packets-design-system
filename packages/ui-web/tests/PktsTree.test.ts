import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildTree(): string {
  return `
    <div id="container" style="padding:16px;width:280px;">
      <pkts-tree content="Root Folder">
        <pkts-tree content="Sub Folder">
          <pkts-tree-leaf content="file-a.txt"></pkts-tree-leaf>
          <pkts-tree-leaf content="file-b.txt"></pkts-tree-leaf>
        </pkts-tree>
        <pkts-tree-leaf content="readme.md"></pkts-tree-leaf>
      </pkts-tree>
    </div>`;
}

test.describe("PktsTree snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsTree-open-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildTree()));
      await page.waitForSelector("pkts-tree");
      await page.waitForTimeout(300);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTree-open-${theme}.png`);
    });

    test(`PktsTree-closed-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;width:280px;">
          <pkts-tree content="Closed Folder" initially-open="false">
            <pkts-tree-leaf content="hidden.txt"></pkts-tree-leaf>
          </pkts-tree>
        </div>`));
      await page.waitForSelector("pkts-tree");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsTree-closed-${theme}.png`);
    });
  });
});

test.describe("PktsTree behavior", () => {
  test("tree opens by default (initiallyOpen defaults true)", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildTree()));
    await page.waitForSelector("pkts-tree");
    await page.waitForTimeout(300);
    // List has class "list" and is shown via style.display=""
    const listDisplay = await page.locator("pkts-tree ul.list").first().evaluate((el) => (el as HTMLElement).style.display);
    expect(listDisplay).not.toBe("none");
  });

  test("initially-open=false renders tree closed", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-tree content="Closed" initially-open="false">
        <pkts-tree-leaf content="file.txt"></pkts-tree-leaf>
      </pkts-tree>`));
    await page.waitForSelector("pkts-tree");
    await page.waitForTimeout(200);
    const listDisplay = await page.locator("pkts-tree ul.list").evaluate((el) => (el as HTMLElement).style.display);
    expect(listDisplay).toBe("none");
  });

  test("content attribute is displayed as the label", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-tree content="My Folder">
        <pkts-tree-leaf content="file.txt"></pkts-tree-leaf>
      </pkts-tree>`));
    await page.waitForSelector("pkts-tree");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-tree")).toContainText("My Folder");
  });
});
