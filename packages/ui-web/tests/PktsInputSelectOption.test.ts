import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildOptions(): string {
  return `
    <div id="container" style="padding: 8px; width: 240px; border: 1px solid #ccc;">
      <pkts-input-select-option value="a">Default option</pkts-input-select-option>
      <pkts-input-select-option value="b" selected>Selected option</pkts-input-select-option>
      <pkts-input-select-option value="c" disabled>Disabled option</pkts-input-select-option>
      <pkts-input-select-option value="d" show-icon>Unselected with icon</pkts-input-select-option>
      <pkts-input-select-option value="e" show-icon selected>Selected with icon</pkts-input-select-option>
    </div>
  `;
}

// ==========================================================================
// Visual snapshots
// ==========================================================================

test.describe("PktsInputSelectOption snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputSelectOption-variants-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildOptions());
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select-option");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelectOption-variants-${theme}.png`,
      );
    });
  });
});

// ==========================================================================
// Behavioral
// ==========================================================================

test.describe("PktsInputSelectOption behavior", () => {
  async function setup(page: import("@playwright/test").Page, html: string) {
    await page.setContent(createTestHTML("light", html));
    await page.waitForSelector("pkts-input-select-option");
    await page.waitForTimeout(200);
  }

  test("click fires pkts-option-select event with value and label", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="opt1">Label One</pkts-input-select-option>
       <div id="log"></div>
       <script>
         document.querySelector('pkts-input-select-option').addEventListener('pkts-option-select', (e) => {
           document.getElementById('log').textContent = JSON.stringify(e.detail);
         });
       </script>`,
    );

    await page.locator("pkts-input-select-option button").click();
    const log = await page.locator("#log").textContent();
    const detail = JSON.parse(log || "{}");
    expect(detail.value).toBe("opt1");
    expect(detail.label).toBe("Label One");
  });

  test("disabled option does not fire pkts-option-select", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="x" disabled>Disabled</pkts-input-select-option>
       <div id="log">none</div>
       <script>
         document.querySelector('pkts-input-select-option').addEventListener('pkts-option-select', () => {
           document.getElementById('log').textContent = 'fired';
         });
       </script>`,
    );

    await page.locator("pkts-input-select-option button").click({ force: true });
    await expect(page.locator("#log")).toHaveText("none");
  });

  test("selected attribute renders pkts-selected class on button", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="s" selected>Selected</pkts-input-select-option>`,
    );
    await expect(page.locator("pkts-input-select-option button")).toHaveClass(
      /pkts-selected/,
    );
  });

  test("show-icon renders a pkts-icon element", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="i" show-icon>With icon</pkts-input-select-option>`,
    );
    await expect(
      page.locator("pkts-input-select-option button pkts-icon"),
    ).toHaveCount(1);
  });

  test("show-icon selected renders check icon", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="i" show-icon selected>Checked</pkts-input-select-option>`,
    );
    await expect(
      page.locator("pkts-input-select-option button pkts-icon"),
    ).toHaveAttribute("name", "check");
  });

  test("show-icon unselected renders square icon", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="i" show-icon>Unchecked</pkts-input-select-option>`,
    );
    await expect(
      page.locator("pkts-input-select-option button pkts-icon"),
    ).toHaveAttribute("name", "square");
  });

  test("button has role=option", async ({ page }) => {
    await setup(
      page,
      `<pkts-input-select-option value="r">Role test</pkts-input-select-option>`,
    );
    await expect(page.locator("pkts-input-select-option button")).toHaveAttribute(
      "role",
      "option",
    );
  });
});
