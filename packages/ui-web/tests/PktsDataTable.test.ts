import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const COLUMNS = JSON.stringify([
  { key: "name", label: "Name", width: "40%", sortable: true },
  { key: "role", label: "Role", width: "30%", sortable: true },
  { key: "status", label: "Status", width: "30%", sortable: false },
]);

const DATA = JSON.stringify([
  { name: "Alice Smith", role: "Engineer", status: "Active" },
  { name: "Bob Johnson", role: "Product", status: "Away" },
  { name: "Carol White", role: "Design", status: "Active" },
]);

const VARIANTS = [
  { key: "default", variant: null },
  { key: "branded", variant: "branded" },
  { key: "simple", variant: "simple" },
] as const;

function buildTable(opts: {
  variant?: string | null;
  sortable?: boolean;
  columns?: string;
  data?: string;
  style?: string;
}): string {
  const {
    variant,
    sortable = false,
    columns = COLUMNS,
    data = DATA,
    style = "width: 560px;",
  } = opts;

  const variantAttr = variant ? ` variant="${variant}"` : "";
  const sortableAttr = sortable ? " sortable" : "";

  return `<div id="container" style="padding:16px;${style}">
    <pkts-data-table${variantAttr}${sortableAttr} columns='${columns}' data='${data}'></pkts-data-table>
  </div>`;
}

// ==========================================================================
// Visual snapshots (3 variants × 2 themes)
// ==========================================================================

test.describe("PktsDataTable snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key, variant }) => {
      test(`PktsDataTable-${key}-${theme}`, async ({ page }) => {
        const html = createTestHTML(theme, buildTable({ variant }));
        await page.setContent(html);
        await page.waitForSelector("pkts-data-table");
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(
          `PktsDataTable-${key}-${theme}.png`,
        );
      });
    });

    test(`PktsDataTable-sortable-${theme}`, async ({ page }) => {
      const html = createTestHTML(theme, buildTable({ sortable: true }));
      await page.setContent(html);
      await page.waitForSelector("pkts-data-table");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(
        `PktsDataTable-sortable-${theme}.png`,
      );
    });
  });
});

// ==========================================================================
// Behavioral: sorting
// ==========================================================================

test.describe("PktsDataTable sorting", () => {
  async function setup(
    page: import("@playwright/test").Page,
    opts: Parameters<typeof buildTable>[0] = {},
  ) {
    const html = createTestHTML("light", buildTable({ sortable: true, ...opts }));
    await page.setContent(html);
    await page.waitForSelector("pkts-data-table");
    await page.waitForTimeout(200);
  }

  test("sortable columns render sort icons", async ({ page }) => {
    await setup(page);
    await expect(page.locator("pkts-data-table [data-sort-key]")).toHaveCount(2);
  });

  test("non-sortable column has no sort icon", async ({ page }) => {
    await setup(page);
    await expect(
      page.locator("pkts-data-table [data-sort-key='status']"),
    ).toHaveCount(0);
  });

  test("clicking a sortable column sorts descending on first click", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-data-table [data-sort-key='name']").click();
    await page.waitForTimeout(100);

    const firstCell = await page
      .locator("pkts-data-table tbody tr:first-child td[data-parent='Name']")
      .textContent();
    expect(firstCell?.trim()).toBe("Carol White");
  });

  test("clicking sorted column a second time sorts ascending", async ({ page }) => {
    await setup(page);
    await page.locator("pkts-data-table [data-sort-key='name']").click();
    await page.waitForTimeout(100);
    await page.locator("pkts-data-table [data-sort-key='name']").click();
    await page.waitForTimeout(100);

    const firstCell = await page
      .locator("pkts-data-table tbody tr:first-child td[data-parent='Name']")
      .textContent();
    expect(firstCell?.trim()).toBe("Alice Smith");
  });

  test("sort-change event fires with sortState", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `${buildTable({ sortable: true })}
      <div id="log"></div>
      <script>
        document.querySelector('pkts-data-table').addEventListener('sort-change', (e) => {
          document.getElementById('log').textContent = JSON.stringify(e.detail);
        });
      </script>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-data-table");
    await page.waitForTimeout(200);

    await page.locator("pkts-data-table [data-sort-key='role']").click();
    await page.waitForTimeout(100);

    const log = await page.locator("#log").textContent();
    const detail = JSON.parse(log || "{}");
    expect(detail.sortState).toBeDefined();
    expect(["ASC", "DESC"]).toContain(detail.sortState.role);
  });

  test("sorting one column resets another column's sort state", async ({ page }) => {
    await setup(page);

    await page.locator("pkts-data-table [data-sort-key='name']").click();
    await page.waitForTimeout(100);
    await page.locator("pkts-data-table [data-sort-key='role']").click();
    await page.waitForTimeout(100);

    // Name should now be in NONE state — first row sorted by role DESC (Product > Engineer > Design)
    const firstRole = await page
      .locator("pkts-data-table tbody tr:first-child td[data-parent='Role']")
      .textContent();
    expect(firstRole?.trim()).toBe("Product");
  });
});

// ==========================================================================
// Behavioral: rendering
// ==========================================================================

test.describe("PktsDataTable rendering", () => {
  test("renders correct number of rows", async ({ page }) => {
    const html = createTestHTML("light", buildTable({}));
    await page.setContent(html);
    await page.waitForSelector("pkts-data-table");
    await page.waitForTimeout(200);

    await expect(page.locator("pkts-data-table tbody tr")).toHaveCount(3);
  });

  test("renders correct number of columns", async ({ page }) => {
    const html = createTestHTML("light", buildTable({}));
    await page.setContent(html);
    await page.waitForSelector("pkts-data-table");
    await page.waitForTimeout(200);

    await expect(page.locator("pkts-data-table thead th")).toHaveCount(3);
  });

  test("empty state renders an empty table", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div id="container" style="padding:16px;width:400px;">
        <pkts-data-table columns='${COLUMNS}' data='[]'></pkts-data-table>
      </div>`,
    );
    await page.setContent(html);
    await page.waitForSelector("pkts-data-table");
    await page.waitForTimeout(200);

    await expect(page.locator("pkts-data-table tbody tr")).toHaveCount(0);
  });
});
