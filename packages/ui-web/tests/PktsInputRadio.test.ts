import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const VARIANTS = [
  { key: "default", classes: "" },
  { key: "branded", classes: " pkts-branded" },
] as const;

test.describe("PktsInputRadio snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key }) => {
      test(`PktsInputRadio-${key}-${theme}`, async ({ page }) => {
        await page.setContent(createTestHTML(theme, `
          <div id="container" style="padding:16px;display:flex;flex-direction:column;gap:8px;">
            <pkts-input-radio name="g1" value="a" label="Unchecked" variant="${key}"></pkts-input-radio>
            <pkts-input-radio name="g1" value="b" label="Checked" checked variant="${key}"></pkts-input-radio>
            <pkts-input-radio name="g1" value="c" label="Disabled" disabled variant="${key}"></pkts-input-radio>
          </div>`));
        await page.waitForSelector("pkts-input-radio");
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(`PktsInputRadio-${key}-${theme}.png`);
      });
    });
  });
});

test.describe("PktsInputRadio behavior", () => {
  test("fires change event when clicked", async ({ page }) => {
    await page.setContent(createTestHTML("light", `
      <pkts-input-radio name="test" value="x" label="Option"></pkts-input-radio>
      <div id="log">none</div>
      <script>
        document.querySelector('pkts-input-radio').addEventListener('change', () => {
          document.getElementById('log').textContent = 'changed';
        });
      </script>`));
    await page.waitForSelector("pkts-input-radio");
    await page.waitForTimeout(200);
    await page.locator("pkts-input-radio input[type='radio']").click();
    await expect(page.locator("#log")).toHaveText("changed");
  });

  test("checked attribute sets the input as checked", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-radio name="g" value="v" checked label="Checked"></pkts-input-radio>`));
    await page.waitForSelector("pkts-input-radio");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-radio input[type='radio']")).toBeChecked();
  });

  test("disabled attribute disables the input", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-radio name="g" value="v" disabled label="Disabled"></pkts-input-radio>`));
    await page.waitForSelector("pkts-input-radio");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-radio input[type='radio']")).toBeDisabled();
  });

  test("label attribute renders label text", async ({ page }) => {
    await page.setContent(createTestHTML("light", `<pkts-input-radio name="g" value="v" label="My Label"></pkts-input-radio>`));
    await page.waitForSelector("pkts-input-radio");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-input-radio label")).toHaveText("My Label");
  });
});
