import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildAccordion(opts: {
  header?: string;
  footer?: string;
  variant?: string;
  open?: boolean;
  content?: string;
} = {}): string {
  const {
    header = "Section Header",
    footer = "",
    variant = "",
    open = false,
    content = "<p>Accordion body content goes here.</p>",
  } = opts;
  const attrs = [
    `header="${header}"`,
    footer ? `footer="${footer}"` : "",
    variant ? `variant="${variant}"` : "",
    open ? "open" : "",
  ].filter(Boolean).join(" ");
  return `<div id="container" style="padding:16px;width:400px;">
    <pkts-accordion ${attrs}>${content}</pkts-accordion>
  </div>`;
}

test.describe("PktsAccordion snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsAccordion-closed-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildAccordion()));
      await page.waitForSelector("pkts-accordion");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsAccordion-closed-${theme}.png`);
    });

    test(`PktsAccordion-open-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildAccordion({ open: true })));
      await page.waitForSelector("pkts-accordion");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsAccordion-open-${theme}.png`);
    });

    test(`PktsAccordion-branded-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildAccordion({ variant: "branded", open: true })));
      await page.waitForSelector("pkts-accordion");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsAccordion-branded-${theme}.png`);
    });

    test(`PktsAccordion-with-footer-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildAccordion({ open: true, footer: "Footer note" })));
      await page.waitForSelector("pkts-accordion");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsAccordion-with-footer-${theme}.png`);
    });
  });
});

test.describe("PktsAccordion behavior", () => {
  test("clicking header button toggles open state", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildAccordion({ header: "Toggle Me" })));
    await page.waitForSelector("pkts-accordion");
    await page.waitForTimeout(200);

    await expect(page.locator("pkts-accordion .pkts-accordion-content")).toHaveClass(/pkts-hidden/);
    await page.locator("pkts-accordion .pkts-accordion-open-btn").click();
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-accordion .pkts-accordion-content")).not.toHaveClass(/pkts-hidden/);
  });

  test("clicking icon button also toggles open state", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildAccordion()));
    await page.waitForSelector("pkts-accordion");
    await page.waitForTimeout(200);

    await page.locator("pkts-accordion .pkts-accordion-chevron-button").first().click();
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-accordion .pkts-accordion-content")).not.toHaveClass(/pkts-hidden/);
  });

  test("open attribute sets aria-expanded true", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildAccordion({ open: true })));
    await page.waitForSelector("pkts-accordion");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-accordion .pkts-accordion-open-btn")).toHaveAttribute("aria-expanded", "true");
  });
});
