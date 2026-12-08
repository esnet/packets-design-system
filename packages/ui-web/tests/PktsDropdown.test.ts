import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildDropdown(opts: { mode?: string; caret?: boolean } = {}): string {
  const { mode = "active", caret = false } = opts;
  return `
    <div id="container" style="padding:16px;padding-bottom:160px;width:300px;">
      <pkts-dropdown mode="${mode}" ${caret ? "caret" : ""}>
        <pkts-button slot="anchor" variant="primary">Open Menu</pkts-button>
        <div style="padding:8px;min-width:140px;">
          <pkts-button variant="tertiary" style="width:100%;">Option 1</pkts-button>
          <pkts-button variant="tertiary" style="width:100%;">Option 2</pkts-button>
          <pkts-button variant="tertiary" style="width:100%;">Option 3</pkts-button>
        </div>
      </pkts-dropdown>
    </div>`;
}

test.describe("PktsDropdown snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsDropdown-closed-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildDropdown()));
      await page.waitForSelector("pkts-dropdown");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsDropdown-closed-${theme}.png`);
    });

    test(`PktsDropdown-open-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildDropdown()));
      await page.waitForSelector("pkts-dropdown");
      await page.waitForTimeout(200);
      const anchorBtn = page.locator("pkts-dropdown .contents button").first();
      await anchorBtn.scrollIntoViewIfNeeded();
      await anchorBtn.click();
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsDropdown-open-${theme}.png`);
    });
  });
});

test.describe("PktsDropdown behavior", () => {
  test("content is hidden by default", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildDropdown()));
    await page.waitForSelector("pkts-dropdown");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-dropdown .pkts-dropdown-content")).toHaveClass(/pkts-hidden/);
  });

  test("clicking anchor opens the dropdown content", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildDropdown()));
    await page.waitForSelector("pkts-dropdown");
    await page.waitForTimeout(200);
    const anchorBtn = page.locator("pkts-dropdown .contents button").first();
    await anchorBtn.scrollIntoViewIfNeeded();
    await anchorBtn.click();
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-dropdown .pkts-dropdown-content")).not.toHaveClass(/pkts-hidden/);
  });

  test("Escape key closes the dropdown", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildDropdown()));
    await page.waitForSelector("pkts-dropdown");
    await page.waitForTimeout(200);
    const anchorBtn = page.locator("pkts-dropdown .contents button").first();
    await anchorBtn.scrollIntoViewIfNeeded();
    await anchorBtn.click();
    await page.waitForTimeout(200);
    await page.keyboard.press("Escape");
    await page.waitForTimeout(100);
    await expect(page.locator("pkts-dropdown .pkts-dropdown-content")).toHaveClass(/pkts-hidden/);
  });

  test("clicking outside closes the dropdown", async ({ page }) => {
    await page.setContent(createTestHTML("light", `${buildDropdown()}<div id="outside" style="margin-top:200px;">Outside</div>`));
    await page.waitForSelector("pkts-dropdown");
    await page.waitForTimeout(200);
    const anchorBtn = page.locator("pkts-dropdown .contents button").first();
    await anchorBtn.scrollIntoViewIfNeeded();
    await anchorBtn.click();
    await page.waitForTimeout(200);
    await page.locator("#outside").click();
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-dropdown .pkts-dropdown-content")).toHaveClass(/pkts-hidden/);
  });
});
