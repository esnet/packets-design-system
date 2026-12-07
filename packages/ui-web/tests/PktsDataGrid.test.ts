import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

const VARIANTS = [
  { key: "default", variant: null },
  { key: "branded", variant: "branded" },
  { key: "simple", variant: "simple" },
] as const;

const COLUMNS = JSON.stringify([
  { key: "name", label: "Name", width: "40%", sortable: true, type: "text" },
  { key: "role", label: "Role", width: "30%", sortable: true, type: "text" },
  { key: "age", label: "Age", width: "30%", sortable: true, type: "number" },
]);

const DATA = JSON.stringify([
  { name: "Jane Doe", role: "Engineer", age: "31" },
  { name: "Alice Smith", role: "Product", age: "34" },
  { name: "Bob Johnson", role: "Engineer", age: "27" },
]);

function buildGrid(opts: {
  variant?: string | null;
  sortable?: boolean;
  interactionType?: string;
  columns?: string;
  data?: string;
  style?: string;
}): string {
  const variantAttr = opts.variant ? ` variant="${opts.variant}"` : "";
  const sortableAttr = opts.sortable ? " sortable" : "";
  const interactionAttr = opts.interactionType
    ? ` interaction-type="${opts.interactionType}"`
    : "";
  const styleAttr = opts.style ? ` style="${opts.style}"` : "";
  const cols = opts.columns ?? COLUMNS;
  const data = opts.data ?? DATA;
  return `<pkts-data-grid${variantAttr}${sortableAttr}${interactionAttr}${styleAttr} columns='${cols}' data='${data}'></pkts-data-grid>`;
}

// ==========================================================================
// Visual snapshot tests (3 variants × 2 themes)
// ==========================================================================

test.describe("PktsDataGrid snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    VARIANTS.forEach(({ key, variant }) => {
      test(`PktsDataGrid-${key}-${theme}`, async ({ page }) => {
        const html = createTestHTML(
          theme,
          `<div id="container" style="padding:16px;width:600px;">
            ${buildGrid({ variant, sortable: true })}
           </div>`,
        );
        await page.setContent(html);
        await page.waitForTimeout(200);
        await expect(page.locator("#container")).toHaveScreenshot(
          `PktsDataGrid-${key}-${theme}.png`,
        );
      });
    });
  });
});

// ==========================================================================
// Behavioral: scope logic
// ==========================================================================

test.describe("PktsDataGrid scope", () => {
  async function setupPage(page: import("@playwright/test").Page, opts: Parameters<typeof buildGrid>[0] = {}) {
    const html = createTestHTML(
      "light",
      `<div id="wrapper" style="padding:16px;width:600px;">
        ${buildGrid(opts)}
       </div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
  }

  test("cell mode: clicking a cell activates only that cell", async ({ page }) => {
    await setupPage(page, { interactionType: "cell" });
    // Click the first body cell (name, row 0)
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    // The clicked cell should have data-active
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).toHaveAttribute("data-active", "");
    // Other cells in the same row must NOT be active
    await expect(
      page.locator('pkts-data-grid td[data-col="role"]').first(),
    ).not.toHaveAttribute("data-active");
  });

  test("row mode: clicking a cell activates every cell in the row", async ({ page }) => {
    await setupPage(page, { interactionType: "row" });
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    const row0Cells = await page
      .locator('pkts-data-grid tr:nth-child(1) td[data-col]')
      .all();
    for (const cell of row0Cells) {
      await expect(cell).toHaveAttribute("data-active", "");
    }
    // Row 1 cells must NOT be active
    await expect(
      page.locator('pkts-data-grid tr:nth-child(2) td[data-col="name"]'),
    ).not.toHaveAttribute("data-active");
  });

  test("column mode: clicking a cell activates every cell in the column", async ({ page }) => {
    await setupPage(page, { interactionType: "column" });
    await page.locator('pkts-data-grid td[data-col="role"]').first().click();
    const roleCells = await page
      .locator('pkts-data-grid td[data-col="role"]')
      .all();
    for (const cell of roleCells) {
      await expect(cell).toHaveAttribute("data-active", "");
    }
    // Name column cells must NOT be active
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).not.toHaveAttribute("data-active");
  });

  test("Escape key deactivates the active scope", async ({ page }) => {
    await setupPage(page, { interactionType: "cell" });
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).toHaveAttribute("data-active", "");
    await page.keyboard.press("Escape");
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).not.toHaveAttribute("data-active");
  });

  test("clicking outside the grid deactivates the active scope", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">
        ${buildGrid({ interactionType: "cell" })}
        <div id="outside" style="padding:16px;margin-top:16px;border:1px solid #ccc;">Outside</div>
       </div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).toHaveAttribute("data-active", "");
    await page.locator("#outside").click();
    await expect(
      page.locator('pkts-data-grid td[data-col="name"]').first(),
    ).not.toHaveAttribute("data-active");
  });
});

// ==========================================================================
// Behavioral: readonly toggling
// ==========================================================================

test.describe("PktsDataGrid readonly", () => {
  test("inputs are readonly by default", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">${buildGrid({ interactionType: "cell" })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    // The first input element inside the grid should be readonly
    const firstInput = page.locator('pkts-data-grid td[data-col="name"]').first().locator("input, pkts-input-text, pkts-input-number").first();
    // Check the outer element has readonly attribute
    await expect(
      page.locator('pkts-data-grid td[data-col="name"] pkts-input-text').first(),
    ).toHaveAttribute("readonly", "");
  });

  test("activating a cell removes readonly from its input", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">${buildGrid({ interactionType: "cell" })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    await expect(
      page.locator('pkts-data-grid td[data-col="name"] pkts-input-text').first(),
    ).not.toHaveAttribute("readonly");
    // Other inputs stay readonly
    await expect(
      page.locator('pkts-data-grid td[data-col="role"] pkts-input-text').first(),
    ).toHaveAttribute("readonly", "");
  });
});

// ==========================================================================
// Behavioral: input type fallback
// ==========================================================================

test.describe("PktsDataGrid input type fallback", () => {
  test("unknown type falls back to pkts-input-text", async ({ page }) => {
    const cols = JSON.stringify([
      { key: "x", label: "X", type: "unknown-type" },
    ]);
    const data = JSON.stringify([{ x: "hello" }]);
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:300px;">${buildGrid({ columns: cols, data })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await expect(
      page.locator('pkts-data-grid td[data-col="x"] pkts-input-text'),
    ).toHaveCount(1);
  });

  test("type=text renders pkts-input-text", async ({ page }) => {
    const cols = JSON.stringify([{ key: "n", label: "N", type: "text" }]);
    const data = JSON.stringify([{ n: "foo" }]);
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:300px;">${buildGrid({ columns: cols, data })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await expect(page.locator('pkts-data-grid td pkts-input-text')).toHaveCount(1);
  });

  test("type=number renders pkts-input-number", async ({ page }) => {
    const cols = JSON.stringify([{ key: "n", label: "N", type: "number" }]);
    const data = JSON.stringify([{ n: "42" }]);
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:300px;">${buildGrid({ columns: cols, data })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await expect(page.locator('pkts-data-grid td pkts-input-number')).toHaveCount(1);
  });
});

// ==========================================================================
// Behavioral: sortable
// ==========================================================================

test.describe("PktsDataGrid sortable", () => {
  test("sortable=false renders no clickable sort wrappers", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">${buildGrid({ sortable: false })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await expect(page.locator('pkts-data-grid [data-sort-key]')).toHaveCount(0);
  });

  test("sortable=true renders sort key on sortable columns", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">${buildGrid({ sortable: true })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    // All 3 columns have sortable:true in COLUMNS fixture
    await expect(page.locator('pkts-data-grid [data-sort-key]')).toHaveCount(3);
  });

  test("per-column sortable:false opts that column out", async ({ page }) => {
    const cols = JSON.stringify([
      { key: "name", label: "Name", sortable: true, type: "text" },
      { key: "role", label: "Role", sortable: false, type: "text" },
    ]);
    const data = JSON.stringify([{ name: "A", role: "X" }]);
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:400px;">${buildGrid({ columns: cols, data, sortable: true })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);
    await expect(page.locator('pkts-data-grid [data-sort-key]')).toHaveCount(1);
    await expect(page.locator('pkts-data-grid [data-sort-key="name"]')).toHaveCount(1);
    await expect(page.locator('pkts-data-grid [data-sort-key="role"]')).toHaveCount(0);
  });
});

// ==========================================================================
// Behavioral: sorting keeps correct rowIndex in change events
// ==========================================================================

test.describe("PktsDataGrid sort + change event", () => {
  test("rowIndex in change event refers to original data index after sort", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">
        ${buildGrid({ sortable: true, interactionType: "cell" })}
        <div id="log"></div>
       </div>
      <script>
        document.querySelector('pkts-data-grid').addEventListener('change', (e) => {
          document.getElementById('log').textContent = JSON.stringify(e.detail);
        });
      </script>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(300);

    // Click Name header to sort ASC (Alice → Bob → Jane order)
    await page.locator('pkts-data-grid [data-sort-key="name"]').click();
    await page.waitForTimeout(100);

    // Now click the first visible body cell (name column, first row after sort = Alice)
    // Alice is originally at index 1 in DATA fixture
    await page.locator('pkts-data-grid td[data-col="name"]').first().click();
    await page.waitForTimeout(100);

    // Type a character to trigger change event
    const activeInput = page.locator('pkts-data-grid td[data-active] input').first();
    await activeInput.fill("Alice Updated");
    await activeInput.press("Tab"); // triggers blur → native change event
    await page.waitForTimeout(100);

    const logText = await page.locator("#log").textContent();
    const detail = JSON.parse(logText || "{}");
    // Alice was originalIndex=1 in the DATA array
    expect(detail.key).toBe("name");
    expect(detail.rowIndex).toBe(1);
  });

  test("sorted rows display correct values after sort", async ({ page }) => {
    const html = createTestHTML(
      "light",
      `<div style="padding:16px;width:600px;">${buildGrid({ sortable: true })}</div>`,
    );
    await page.setContent(html);
    await page.waitForTimeout(200);

    // Click name header to sort ASC
    await page.locator('pkts-data-grid [data-sort-key="name"]').click();
    await page.waitForTimeout(100);

    // First body row should now be Alice (sorted ASC)
    const firstCellValue = await page
      .locator('pkts-data-grid tbody tr:first-child td[data-col="name"] pkts-input-text')
      .getAttribute("value");
    expect(firstCellValue).toBe("Alice Smith");

    // Sort DESC
    await page.locator('pkts-data-grid [data-sort-key="name"]').click();
    await page.waitForTimeout(100);
    // First row should now be Jane
    const firstCellDesc = await page
      .locator('pkts-data-grid tbody tr:first-child td[data-col="name"] pkts-input-text')
      .getAttribute("value");
    expect(firstCellDesc).toBe("Jane Doe");
  });
});
