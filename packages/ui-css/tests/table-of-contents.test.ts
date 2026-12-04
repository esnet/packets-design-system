import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildTOC(opts: { activeIndex?: number; sticky?: boolean } = {}): string {
  const { activeIndex = -1, sticky = false } = opts;
  const stickyClass = sticky ? " pkts-sticky" : "";

  const items = ["Introduction", "Installation", "Usage", "API Reference"];

  const listItems = items
    .map((label, i) => {
      const activeClass = i === activeIndex ? " active" : "";
      return `<li class="${activeClass}"><a href="#">${label}</a></li>`;
    })
    .join("");

  return `
    <div id="container" style="padding: 16px; width: 240px;">
      <nav class="pkts-table-of-contents${stickyClass}">
        <ul>${listItems}</ul>
      </nav>
    </div>
  `;
}

test.describe("Pkts TableOfContents CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`table-of-contents-default-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildTOC());
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `table-of-contents-default-${theme}.png`,
      );
    });

    test(`table-of-contents-active-item-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(theme, buildTOC({ activeIndex: 1 }));
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `table-of-contents-active-item-${theme}.png`,
      );
    });
  });
});
