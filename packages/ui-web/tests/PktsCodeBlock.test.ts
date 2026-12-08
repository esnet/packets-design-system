import { test, expect } from "@playwright/test";
import { createTestHTML } from "./test-utils";

type Theme = "light" | "dark";

function buildCodeBlock(opts: {
  language?: string;
  copyable?: string;
  comment?: boolean;
  code?: string;
  content?: string;
} = {}): string {
  const {
    language = "javascript",
    copyable,
    comment = false,
    content = "const x = 42;",
  } = opts;
  const attrs = [
    `language="${language}"`,
    copyable !== undefined ? `copyable="${copyable}"` : "",
    comment ? "comment" : "",
  ].filter(Boolean).join(" ");
  return `<div id="container" style="padding:16px;width:400px;">
    <pkts-code-block ${attrs}>${content}</pkts-code-block>
  </div>`;
}

test.describe("PktsCodeBlock snapshots", () => {
  (["light", "dark"] as Theme[]).forEach((theme) => {
    test(`PktsCodeBlock-default-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildCodeBlock()));
      await page.waitForSelector("pkts-code-block");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCodeBlock-default-${theme}.png`);
    });

    test(`PktsCodeBlock-comment-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildCodeBlock({ comment: true, content: "# This is a comment" })));
      await page.waitForSelector("pkts-code-block");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCodeBlock-comment-${theme}.png`);
    });

    test(`PktsCodeBlock-no-copy-${theme}`, async ({ page }) => {
      await page.setContent(createTestHTML(theme, buildCodeBlock({ copyable: "false" })));
      await page.waitForSelector("pkts-code-block");
      await page.waitForTimeout(200);
      await expect(page.locator("#container")).toHaveScreenshot(`PktsCodeBlock-no-copy-${theme}.png`);
    });
  });
});

test.describe("PktsCodeBlock behavior", () => {
  test("renders language badge", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildCodeBlock({ language: "python" })));
    await page.waitForSelector("pkts-code-block");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-code-block .pkts-code-block-lang-chip")).toHaveText("python");
  });

  test("copy button is present by default", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildCodeBlock()));
    await page.waitForSelector("pkts-code-block");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-code-block button[aria-label='Copy code']")).toHaveCount(1);
  });

  test("copyable=false hides copy button", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildCodeBlock({ copyable: "false" })));
    await page.waitForSelector("pkts-code-block");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-code-block button[aria-label='Copy code']")).toHaveCount(0);
  });

  test("code content is rendered inside pre>code", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildCodeBlock({ content: "let y = 10;" })));
    await page.waitForSelector("pkts-code-block");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-code-block pre code")).toContainText("let y = 10;");
  });

  test("comment variant adds comment class", async ({ page }) => {
    await page.setContent(createTestHTML("light", buildCodeBlock({ comment: true })));
    await page.waitForSelector("pkts-code-block");
    await page.waitForTimeout(200);
    await expect(page.locator("pkts-code-block .pkts-code-block")).toHaveClass(/comment/);
  });
});
