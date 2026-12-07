import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const VARIANTS = [
  { key: "default", attrs: "" },
  { key: "branded", attrs: 'variant="branded"' },
  { key: "error", attrs: "error" },
  { key: "disabled", attrs: "disabled" },
  { key: "readonly", attrs: 'readonly value="Readonly value"' },
] as const;

test.describe("PktsInputTextArea snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key, attrs }) => {
      test(`PktsInputTextArea-${key}-${theme}`, async ({ page }) => {
        await page.setContent(createTestHTML(theme, `
          <div id="container" style="padding:16px;width:300px;">
            <pkts-input-text-area ${attrs} placeholder="Enter text…"></pkts-input-text-area>
          </div>`));
        await page.waitForSelector("pkts-input-text-area");
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(`PktsInputTextArea-${key}-${theme}.png`);
      });
    });
  });
});

test.describe("PktsInputTextArea behavior", () => {
  test("renders a textarea element", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area placeholder="Type here"></pkts-input-text-area>`));
    await page.waitForSelector("pkts-input-text-area");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-text-area textarea")).toHaveCount(1);
  });

  test("disabled textarea is not editable", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area disabled></pkts-input-text-area>`));
    await page.waitForSelector("pkts-input-text-area");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-text-area textarea")).toBeDisabled();
  });

  test("value attribute sets initial textarea content", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-text-area value="Hello world"></pkts-input-text-area>`));
    await page.waitForSelector("pkts-input-text-area");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-text-area textarea")).toHaveValue("Hello world");
  });
});
