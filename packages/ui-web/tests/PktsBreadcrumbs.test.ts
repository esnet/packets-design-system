import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

test.describe("PktsBreadcrumbs Web Component", () => {
  test("multiple-items", async ({ page }) => {
    const breadcrumbs = JSON.stringify([
      { href: "#", children: "Home" },
      { href: "#", children: "Products" },
      { href: "#", children: "Category" },
      { href: "#", children: "Current Page" },
    ]);
    const html = createTestHTML(
      "light",
      `<pkts-breadcrumbs breadcrumbs='${breadcrumbs}'></pkts-breadcrumbs>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-breadcrumbs");
    const breadcrumbsEl = page.locator("pkts-breadcrumbs > ul").first();
    await expect(breadcrumbsEl).toHaveScreenshot(
      "PktsBreadcrumbs-multiple-items.png",
    );
  });

  test("single-item", async ({ page }) => {
    const breadcrumbs = JSON.stringify([
      { href: "#", children: "Home" },
    ]);
    const html = createTestHTML(
      "light",
      `<pkts-breadcrumbs breadcrumbs='${breadcrumbs}'></pkts-breadcrumbs>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-breadcrumbs");
    const breadcrumbsEl = page.locator("pkts-breadcrumbs > ul").first();
    await expect(breadcrumbsEl).toHaveScreenshot(
      "PktsBreadcrumbs-single-item.png",
    );
  });
});
