import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const VARIANTS = [
  { key: "default", classes: "" },
  { key: "branded", classes: " pkts-branded" },
  { key: "simple", classes: " pkts-simple" },
] as const;

function buildTable(classes: string): string {
  return `
    <div id="container" style="padding: 16px; width: 560px;">
      <table class="pkts-data-table${classes}">
        <thead>
          <tr>
            <th style="width: 40%">
              <div class="labelWrapper" data-sort-key="name" style="cursor: pointer;">
                Name
                <span class="pkts-data-table-sort-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
                </span>
              </div>
            </th>
            <th style="width: 30%">
              <div class="labelWrapper" data-sort-key="role" style="cursor: pointer;">
                Role
                <span class="pkts-data-table-sort-icon">
                  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/></svg>
                </span>
              </div>
            </th>
            <th style="width: 30%">
              <div class="labelWrapper">Status</div>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-parent="Name">Alice Smith</td>
            <td data-parent="Role">Engineer</td>
            <td data-parent="Status">Active</td>
          </tr>
          <tr>
            <td data-parent="Name">Bob Johnson</td>
            <td data-parent="Role">Product</td>
            <td data-parent="Status">Away</td>
          </tr>
          <tr>
            <td data-parent="Name">Carol White</td>
            <td data-parent="Role">Design</td>
            <td data-parent="Status">Active</td>
          </tr>
        </tbody>
      </table>
    </div>
  `;
}

test.describe("Pkts DataTable CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key, classes }) => {
      test(`data-table-${key}-${theme}`, async ({ page }) => {
        const html = createCSSTestHTML(theme, buildTable(classes));
        await page.setContent(html);
        await page.waitForTimeout(100);
        await expect(page.locator("#container")).toHaveScreenshot(
          `data-table-${key}-${theme}.png`,
        );
      });
    });

    test(`data-table-sort-asc-${theme}`, async ({ page }) => {
      const html = createCSSTestHTML(
        theme,
        `<div id="container" style="padding: 16px; width: 560px;">
          <table class="pkts-data-table">
            <thead>
              <tr>
                <th style="width: 50%">
                  <div class="labelWrapper" style="cursor: pointer;">
                    Name
                    <span class="pkts-data-table-sort-icon">
                      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m3 16 4 4 4-4"/><path d="M7 20V4"/><path d="M11 4h4"/><path d="M11 8h7"/><path d="M11 12h10"/></svg>
                    </span>
                  </div>
                </th>
                <th style="width: 50%"><div class="labelWrapper">Role</div></th>
              </tr>
            </thead>
            <tbody>
              <tr><td data-parent="Name">Alice</td><td data-parent="Role">Engineer</td></tr>
              <tr><td data-parent="Name">Bob</td><td data-parent="Role">Product</td></tr>
            </tbody>
          </table>
        </div>`,
      );
      await page.setContent(html);
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(
        `data-table-sort-asc-${theme}.png`,
      );
    });
  });
});
