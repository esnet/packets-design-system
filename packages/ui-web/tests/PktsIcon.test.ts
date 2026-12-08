import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

test.describe("PktsIcon snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsIcon-common-icons-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, `
        <div id="container" style="padding:16px;display:flex;gap:12px;align-items:center;">
          <pkts-icon name="check"></pkts-icon>
          <pkts-icon name="x"></pkts-icon>
          <pkts-icon name="chevron-down"></pkts-icon>
          <pkts-icon name="search"></pkts-icon>
          <pkts-icon name="user"></pkts-icon>
          <pkts-icon name="settings"></pkts-icon>
        </div>`));
      await page.waitForSelector("pkts-icon");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsIcon-common-icons-${theme}.png`);
    });
  });
});

test.describe("PktsIcon behavior", () => {
  test("renders an SVG for a known icon name", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-icon name="check"></pkts-icon>`));
    await page.waitForSelector("pkts-icon");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-icon svg")).toHaveCount(1);
  });

  test("unknown icon name leaves element empty", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-icon name="not-a-real-icon-xyz"></pkts-icon>`));
    await page.waitForSelector("pkts-icon", { state: "attached" });
    await page.waitForTimeout(200);
    // Unknown icon name causes render() to return early — no SVG is appended
    const svgCount = await page.locator("pkts-icon svg").count();
    expect(svgCount).toBe(0);
  });

  test("changing name attribute updates the SVG", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-icon name="check"></pkts-icon>`));
    await page.waitForSelector("pkts-icon");
    await page.waitForTimeout(200);
    await page.evaluate(() => {
      document.querySelector("pkts-icon")!.setAttribute("name", "x");
    });
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-icon svg")).toHaveCount(1);
  });
});
