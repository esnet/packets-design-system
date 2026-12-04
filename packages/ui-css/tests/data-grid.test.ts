import { test, expect } from "@playwright/test";
import { createCSSTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildDataGrid(opts: { activeCol?: string } = {}): string {
  const { activeCol } = opts;
  return `
    <div id="container" style="padding:16px;width:560px;">
      <table class="pkts-data-table pkts-data-grid">
        <thead>
          <tr>
            <th style="width:40%"><div class="labelWrapper">Name</div></th>
            <th style="width:30%"><div class="labelWrapper">Role</div></th>
            <th style="width:30%"><div class="labelWrapper">Status</div></th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td data-col="name" ${activeCol === "name" ? "data-active" : ""}>
              <div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Alice Smith" /></div>
            </td>
            <td data-col="role" ${activeCol === "role" ? "data-active" : ""}>
              <div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Engineer" /></div>
            </td>
            <td data-col="status">
              <div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Active" /></div>
            </td>
          </tr>
          <tr>
            <td data-col="name"><div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Bob Johnson" /></div></td>
            <td data-col="role"><div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Product" /></div></td>
            <td data-col="status"><div class="pkts-input-text" style="padding:4px 8px;"><input type="text" value="Away" /></div></td>
          </tr>
        </tbody>
      </table>
    </div>`;
}

test.describe("Pkts DataGrid CSS Component", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`data-grid-default-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildDataGrid()));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`data-grid-default-${theme}.png`);
    });

    test(`data-grid-active-cell-${theme}`, async ({ page }) => {
      await page.setContent(createCSSTestHTML(theme, buildDataGrid({ activeCol: "name" })));
      await page.waitForTimeout(100);
      await expect(page.locator("#container")).toHaveScreenshot(`data-grid-active-cell-${theme}.png`);
    });
  });
});
