import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";
type Variant = "default" | "branded";

const VARIANTS: Variant[] = ["default", "branded"];
const THEMES: Theme[] = ["light", "dark"];

function buildDropZone(variant: Variant, opts: { disabled?: boolean; label?: string; maxFiles?: number } = {}): string {
  const variantAttr = variant !== "default" ? `variant="${variant}"` : "";
  const disabledAttr = opts.disabled ? "disabled" : "";
  const labelAttr = opts.label ? `label="${opts.label}"` : "";
  const maxAttr = opts.maxFiles != null ? `max-files="${opts.maxFiles}"` : "";
  return `
    <div id="container" style="padding: 16px; max-width: 480px;">
      <pkts-input-file type="drop-zone" ${variantAttr} ${labelAttr} ${maxAttr} ${disabledAttr}></pkts-input-file>
    </div>
  `;
}

function buildButton(variant: Variant, opts: { disabled?: boolean; label?: string; maxFiles?: number } = {}): string {
  const variantAttr = variant !== "default" ? `variant="${variant}"` : "";
  const disabledAttr = opts.disabled ? "disabled" : "";
  const labelAttr = opts.label ? `label="${opts.label}"` : "";
  const maxAttr = opts.maxFiles != null ? `max-files="${opts.maxFiles}"` : "";
  return `
    <div id="container" style="padding: 16px; max-width: 480px;">
      <pkts-input-file type="button" ${variantAttr} ${labelAttr} ${maxAttr} ${disabledAttr}></pkts-input-file>
    </div>
  `;
}

test.describe("PktsInputFile Web Component", () => {
  THEMES.forEach((theme) => {
    // ── Drop zone ──────────────────────────────────────────────────────────
    VARIANTS.forEach((variant) => {
      test(`PktsInputFile-dropzone-${variant}-${theme}`, async ({ page }) => {
        const html = createTestHTML(theme, buildDropZone(variant));
        await page.setContent(html);
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(
          `PktsInputFile-dropzone-${variant}-${theme}.png`,
        );
      });

      test(`PktsInputFile-dropzone-${variant}-hover-${theme}`, async ({ page }) => {
        const html = createTestHTML(theme, buildDropZone(variant));
        await page.setContent(html);
        await page.waitForTimeout(200);
        await page.locator(".pkts-input-file").hover();
        await expect(page.locator("#container")).toHaveScreenshot(
          `PktsInputFile-dropzone-${variant}-hover-${theme}.png`,
        );
      });
    });

    test(`PktsInputFile-dropzone-disabled-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildDropZone("default", { disabled: true }));
      await page.setContent(html);
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputFile-dropzone-disabled-${theme}.png`,
      );
    });

    test(`PktsInputFile-dropzone-max-files-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildDropZone("default", { maxFiles: 3 }));
      await page.setContent(html);
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputFile-dropzone-max-files-${theme}.png`,
      );
    });

    // ── Button ─────────────────────────────────────────────────────────────
    VARIANTS.forEach((variant) => {
      test(`PktsInputFile-button-${variant}-${theme}`, async ({ page }) => {
        const html = createTestHTML(theme, buildButton(variant));
        await page.setContent(html);
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(
          `PktsInputFile-button-${variant}-${theme}.png`,
        );
      });
    });

    test(`PktsInputFile-button-disabled-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildButton("default", { disabled: true }));
      await page.setContent(html);
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputFile-button-disabled-${theme}.png`,
      );
    });

    test(`PktsInputFile-button-custom-label-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildButton("branded", { label: "Upload Config" }),
      );
      await page.setContent(html);
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputFile-button-custom-label-${theme}.png`,
      );
    });
  });
});
