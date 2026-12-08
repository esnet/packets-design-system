import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const OPTIONS = JSON.stringify([
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
]);

function buildSelect(opts: {
  variant?: string;
  value?: string;
  disabled?: boolean;
  error?: boolean;
  readonly?: boolean;
  options?: string;
  placeholder?: string;
  children?: string;
  style?: string;
}): string {
  const {
    variant,
    value,
    disabled,
    error,
    readonly,
    options = OPTIONS,
    placeholder,
    children = "",
    style = "width: 280px;",
  } = opts;

  const attrs = [
    variant ? `variant="${variant}"` : "",
    value ? `value="${value}"` : "",
    disabled ? "disabled" : "",
    error ? "error" : "",
    readonly ? "readonly" : "",
    options ? `options='${options}'` : "",
    placeholder ? `placeholder="${placeholder}"` : "",
  ]
    .filter(Boolean)
    .join(" ");

  return `<div id="container" style="padding:16px;padding-bottom:220px;${style}">
    <pkts-input-select ${attrs}>${children}</pkts-input-select>
  </div>`;
}

// ==========================================================================
// Visual snapshots
// ==========================================================================

test.describe("PktsInputSelect snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsInputSelect-default-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildSelect({}));
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-default-${theme}.png`,
      );
    });

    test(`PktsInputSelect-branded-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildSelect({ variant: "branded" }));
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-branded-${theme}.png`,
      );
    });

    test(`PktsInputSelect-error-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildSelect({ error: true }));
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-error-${theme}.png`,
      );
    });

    test(`PktsInputSelect-disabled-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildSelect({ disabled: true }));
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-disabled-${theme}.png`,
      );
    });

    test(`PktsInputSelect-with-value-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildSelect({ value: "banana" }),
      );
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-with-value-${theme}.png`,
      );
    });

    test(`PktsInputSelect-readonly-${theme}`, async ({ page }) => {
      const html = createTestHTML(
        theme,
        buildSelect({ readonly: true, value: "apple" }),
      );
      await page.setContent(html);
      await page.waitForSelector("pkts-input-select");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsInputSelect-readonly-${theme}.png`,
      );
    });
  });
});

// ==========================================================================
// Behavioral
// ==========================================================================

test.describe("PktsInputSelect behavior", () => {
  async function setup(
    page: import("@playwright/test").Page,
    opts: Parameters<typeof buildSelect>[0] = {},
  ) {
    const html = createTestHTML("light", buildSelect(opts));
    await page.setContent(html);
    await page.waitForSelector("pkts-input-select");
    await page.waitForTimeout(200);
  }

  test("clicking the action button opens the dropdown", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).toHaveClass(/pkts-open/);
  });

  test("clicking an option sets the value and closes the dropdown", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await page.waitForTimeout(100);
    await page
      .locator("pkts-input-select .pkts-input-select-option")
      .filter({ hasText: "Banana" })
      .click();
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).not.toHaveClass(/pkts-open/);
    await expect(
      page.locator("pkts-input-select .pkts-input-select-search"),
    ).toHaveValue("Banana");
  });

  test("selecting an option fires a change event with the value", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `${buildSelect({})}
      <div id="log"></div>
      <script>
        document.querySelector('pkts-input-select').addEventListener('change', (e) => {
          document.getElementById('log').textContent = JSON.stringify(e.detail);
        });
      </script>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-input-select");
    await page.waitForTimeout(200);

    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await page.waitForTimeout(100);
    await page
      .locator("pkts-input-select .pkts-input-select-option")
      .filter({ hasText: "Cherry" })
      .click();
    await page.waitForTimeout(100);

    const log = await page.locator("#log").textContent();
    const detail = JSON.parse(log || "{}");
    expect(detail.value).toBe("cherry");
  });

  test("Escape key closes the dropdown", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await page.waitForTimeout(100);
    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).toHaveClass(/pkts-open/);

    await page.keyboard.press("Escape");
    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).not.toHaveClass(/pkts-open/);
  });

  test("ArrowDown key navigates to the first option", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-input-select .pkts-input-select-search").click();
    await page.keyboard.press("ArrowDown");
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).toHaveClass(/pkts-open/);
    await expect(
      page.locator("pkts-input-select .pkts-input-select-option.pkts-active").first(),
    ).toBeVisible();
  });

  test("typing filters options", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-input-select .pkts-input-select-search").click();
    await page.keyboard.type("ban");
    await page.waitForTimeout(100);

    const options = await page
      .locator("pkts-input-select .pkts-input-select-option")
      .all();
    expect(options).toHaveLength(1);
    await expect(options[0]).toHaveText("Banana");
  });

  test("clearing value via action button when value is set", async ({ page }) => {
    await setup(page, { value: "apple" });
    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select .pkts-input-select-search"),
    ).toHaveValue("");
  });

  test("disabled select does not open dropdown", async ({ page }) => {
    await setup(page, { disabled: true });
    await page.locator("pkts-input-select .pkts-input-select-action").first().click({ force: true });
    await expect(
      page.locator("pkts-input-select .pkts-input-select-dropdown"),
    ).not.toHaveClass(/pkts-open/);
  });

  test("slotted pkts-input-select-option children are used as options", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div id="container" style="padding:16px;padding-bottom:200px;width:280px;">
        <pkts-input-select>
          <pkts-input-select-option value="x">X Option</pkts-input-select-option>
          <pkts-input-select-option value="y">Y Option</pkts-input-select-option>
        </pkts-input-select>
      </div>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-input-select");
    await page.waitForTimeout(200);

    await page.locator("pkts-input-select .pkts-input-select-action").first().click();
    await page.waitForTimeout(100);

    await expect(
      page.locator("pkts-input-select .pkts-input-select-option"),
    ).toHaveCount(2);
  });
});
