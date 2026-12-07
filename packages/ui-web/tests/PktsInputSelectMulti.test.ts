import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const OPTIONS = JSON.stringify([
  { value: "red", label: "Red" },
  { value: "green", label: "Green" },
  { value: "blue", label: "Blue" },
]);

function buildMultiSelect(opts: {
  variant?: string;
  value?: string;
  disabled?: boolean;
  error?: boolean;
  options?: string;
  style?: string;
}): string {
  const {
    variant,
    value,
    disabled,
    error,
    options = OPTIONS,
    style = "width: 320px;",
  } = opts;

  const attrs = [
    variant ? `variant="${variant}"` : "",
    value ? `value='${value}'` : "",
    disabled ? "disabled" : "",
    error ? "error" : "",
    options ? `options='${options}'` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<div id="container" style="padding:16px;padding-bottom:240px;${style}">
    <pkts-input-select-multi ${attrs}></pkts-input-select-multi>
  </div>`;
}

// ==========================================================================
// Visual snapshots
// ==========================================================================

test.describe("PktsInputSelectMulti snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputSelectMulti-empty-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildMultiSelect({}));
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select-multi");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelectMulti-empty-${theme}.png`,
      );
    });

    test(`PktsInputSelectMulti-with-values-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildMultiSelect({ value: '["red","blue"]' }),
      );
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select-multi");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelectMulti-with-values-${theme}.png`,
      );
    });

    test(`PktsInputSelectMulti-branded-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildMultiSelect({ variant: "branded" }),
      );
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select-multi");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelectMulti-branded-${theme}.png`,
      );
    });

    test(`PktsInputSelectMulti-disabled-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildMultiSelect({ disabled: true }),
      );
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select-multi");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelectMulti-disabled-${theme}.png`,
      );
    });
  });
});

// ==========================================================================
// Behavioral
// ==========================================================================

test.describe("PktsInputSelectMulti behavior", () => {
  async function setup(
    page: import("@playwright/test").Page,
    opts: Parameters<typeof buildMultiSelect>[0] = {},
  ) {
    const html = createTestHTML("light", buildMultiSelect(opts));
    await page.setContent(html);
    await page.waitForSelector("pkts-input-select-multi");
    await page.waitForTimeout(200);
  }

  test("clicking the action button opens the dropdown", async ({ page }) => {
    await setup(page);
    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-action")
      .click();
    await expect(
      page.locator("pkts-input-select-multi .pkts-input-select-multi-dropdown"),
    ).toHaveClass(/pkts-open/);
  });

  test("selecting an option adds a chip and fires change event", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `${buildMultiSelect({})}
      <div id="log"></div>
      <script>
        document.querySelector('pkts-input-select-multi').addEventListener('change', (e) => {
          document.getElementById('log').textContent = JSON.stringify(e.detail);
        });
      </script>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-input-select-multi");
    await page.waitForTimeout(200);

    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-action")
      .click();
    await page.waitForTimeout(100);
    await page
      .locator("pkts-input-select-multi .pkts-input-option")
      .filter({ hasText: "Green" })
      .click();
    await page.waitForTimeout(100);

    const log = await page.locator("#log").textContent();
    const detail = JSON.parse(log || "{}");
    expect(detail.value).toContain("green");
  });

  test("selecting the same option twice deselects it", async ({ page }) => {
    await setup(page);
    const action = page.locator(
      "pkts-input-select-multi .pkts-input-select-multi-action",
    );

    // Open dropdown
    await action.click();
    await page.waitForTimeout(100);

    // Select Red — dropdown stays open
    await page
      .locator("pkts-input-select-multi .pkts-input-option")
      .filter({ hasText: "Red" })
      .click();
    await page.waitForTimeout(100);

    // Deselect Red — dropdown is still open, click it again
    await page
      .locator("pkts-input-select-multi .pkts-input-option")
      .filter({ hasText: "Red" })
      .click();
    await page.waitForTimeout(100);

    // No chips remain
    await expect(
      page.locator("pkts-input-select-multi pkts-chip"),
    ).toHaveCount(0);
  });

  test("Escape key closes the dropdown", async ({ page }) => {
    await setup(page);
    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-action")
      .click();
    await page.waitForTimeout(100);
    await page.keyboard.press("Escape");
    await expect(
      page.locator("pkts-input-select-multi .pkts-input-select-multi-dropdown"),
    ).not.toHaveClass(/pkts-open/);
  });

  test("Backspace removes the last chip", async ({ page }) => {
    await setup(page, { value: '["red","green"]' });
    const search = page.locator(
      "pkts-input-select-multi .pkts-input-select-multi-search",
    );
    await search.click();
    await page.keyboard.press("Backspace");
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select-multi pkts-chip"),
    ).toHaveCount(1);
  });

  test("typing filters the dropdown options", async ({ page }) => {
    await setup(page);
    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-search")
      .click();
    await page.keyboard.type("blu");
    await page.waitForTimeout(100);

    const options = await page
      .locator("pkts-input-select-multi .pkts-input-option")
      .all();
    expect(options).toHaveLength(1);
    await expect(options[0]).toContainText("Blue");
  });

  test("disabled select does not open dropdown", async ({ page }) => {
    await setup(page, { disabled: true });
    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-action")
      .click({ force: true });
    await expect(
      page.locator("pkts-input-select-multi .pkts-input-select-multi-dropdown"),
    ).not.toHaveClass(/pkts-open/);
  });

  test("ArrowDown navigates to the first option", async ({ page }) => {
    await setup(page);
    await page
      .locator("pkts-input-select-multi .pkts-input-select-multi-search")
      .click();
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select-multi .pkts-input-option.pkts-active"),
    ).toHaveCount(1);
  });
});
