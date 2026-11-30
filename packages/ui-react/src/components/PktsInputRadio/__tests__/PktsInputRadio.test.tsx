import * as React from "react";
import { test, expect } from "@playwright/experimental-ct-react";
import { ComponentTestBox } from "../../../lib/utils/ComponentTestBox";
import PktsInputRadio from "../PktsInputRadio";

test.describe("PktsInputRadio", () => {
  ["light", "dark"].forEach((theme: any) => {
    test(`PktsInputRadio-variants-${theme}`, async ({ mount }) => {
      const component = await mount(
        <ComponentTestBox
          theme={theme}
          component={
            <div
              style={{ display: "flex", flexDirection: "column", gap: "8px" }}
            >
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <PktsInputRadio name="unselected-default" />
                <div id="hover-unselected">
                  <PktsInputRadio name="unselected-hover" />
                </div>
                <div id="focus-unselected">
                  <PktsInputRadio name="unselected-focus" />
                </div>
                <PktsInputRadio name="unselected-disabled" disabled />
              </div>
              <div
                style={{ display: "flex", gap: "8px", alignItems: "center" }}
              >
                <PktsInputRadio name="selected-default" defaultChecked />
                <PktsInputRadio name="selected-hover" defaultChecked />
                <PktsInputRadio name="selected-focus" defaultChecked />
                <PktsInputRadio
                  name="selected-disabled"
                  defaultChecked
                  disabled
                />
              </div>
            </div>
          }
        />,
      );
      await component.locator("#focus-unselected input[type='radio']").focus();
      await component.locator("#hover-unselected input[type='radio']").hover();
      await expect(component).toHaveScreenshot(
        `PktsInputRadio-variants-${theme}.png`,
      );
    });
  });

  test("grouped radio buttons", async ({ mount }) => {
    const component = await mount(
      <div>
        <PktsInputRadio name="group1" value="option1" />
        <PktsInputRadio name="group1" value="option2" />
      </div>,
    );
    const radioButtons = component.locator('input[type="radio"]');
    const b1 = radioButtons.nth(0);
    const b2 = radioButtons.nth(1);
    await b1.check();
    await expect(b1).toBeChecked();
    await expect(b2).not.toBeChecked();
    await b2.check();
    await expect(b1).not.toBeChecked();
    await expect(b2).toBeChecked();
  });
});
