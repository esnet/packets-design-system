import { test, expect } from "@playwright/experimental-ct-react";
import React from "react";
import { ComponentTestBox } from "../../../lib/utils/ComponentTestBox";
import PktsInputTextAreaJson from "../PktsInputTextAreaJson";

const VALID_JSON = `{\n  "name": "example",\n  "version": "1.0.0",\n  "tags": ["packets", "design-system"]\n}`;
const INVALID_JSON = `{ "name": "broken", `;
const UNFORMATTED_JSON = `{"name":"compact","version":"1.0.0"}`;

test.describe("PktsInputTextAreaJson", () => {
  (["light", "dark"] as const).forEach((theme) => {
    test(`PktsInputTextAreaJson-states-${theme}`, async ({ mount }) => {
      const component = await mount(
        <ComponentTestBox
          theme={theme}
          component={
            <div style={{ display: "flex", flexDirection: "column", gap: "16px", width: "360px" }}>
              {/* Empty — no status shown */}
              <PktsInputTextAreaJson placeholder="Paste or type JSON here…" resize="both" />

              {/* Pre-seeded with valid JSON */}
              <PktsInputTextAreaJson defaultValue={VALID_JSON} resize="both" />

              {/* Pre-seeded with invalid JSON */}
              <PktsInputTextAreaJson defaultValue={INVALID_JSON} resize="both" />

              {/* Disabled with valid JSON */}
              <PktsInputTextAreaJson defaultValue={VALID_JSON} resize="both" disabled />
            </div>
          }
        />
      );
      await expect(component).toHaveScreenshot(
        `PktsInputTextAreaJson-states-${theme}.png`
      );
    });

    test(`PktsInputTextAreaJson-format-${theme}`, async ({ mount }) => {
      const component = await mount(
        <ComponentTestBox
          theme={theme}
          component={
            <div style={{ width: "360px" }}>
              <PktsInputTextAreaJson
                defaultValue={UNFORMATTED_JSON}
                resize="both"
              />
            </div>
          }
        />
      );

      // Format button should be enabled — click it
      const formatBtn = component.getByRole("button", { name: "Format JSON" });
      await formatBtn.click();

      await expect(component).toHaveScreenshot(
        `PktsInputTextAreaJson-format-${theme}.png`
      );
    });
  });

  test("shows valid status after typing valid JSON", async ({ mount }) => {
    const component = await mount(
      <ComponentTestBox
        theme="light"
        component={<PktsInputTextAreaJson placeholder="Type JSON…" />}
      />
    );

    const textarea = component.locator("textarea");
    await textarea.fill('{"key": "value"}');

    await expect(component.getByText("✓ Valid JSON")).toBeVisible();
  });

  test("shows invalid status after typing invalid JSON", async ({ mount }) => {
    const component = await mount(
      <ComponentTestBox
        theme="light"
        component={<PktsInputTextAreaJson placeholder="Type JSON…" />}
      />
    );

    const textarea = component.locator("textarea");
    await textarea.fill('{ "key": ');

    await expect(component.getByText("✗ Invalid JSON")).toBeVisible();
  });

  test("format button is disabled when JSON is invalid", async ({ mount }) => {
    const component = await mount(
      <ComponentTestBox
        theme="light"
        component={
          <PktsInputTextAreaJson defaultValue={INVALID_JSON} />
        }
      />
    );

    const formatBtn = component.getByRole("button", { name: "Format JSON" });
    await expect(formatBtn).toBeDisabled();
  });

  test("format button pretty-prints valid JSON", async ({ mount }) => {
    const component = await mount(
      <ComponentTestBox
        theme="light"
        component={
          <PktsInputTextAreaJson defaultValue={UNFORMATTED_JSON} />
        }
      />
    );

    const formatBtn = component.getByRole("button", { name: "Format JSON" });
    await formatBtn.click();

    const textarea = component.locator("textarea");
    const formatted = await textarea.inputValue();
    expect(formatted).toBe(JSON.stringify(JSON.parse(UNFORMATTED_JSON), null, 2));
  });
});
