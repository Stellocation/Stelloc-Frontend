import { test, expect } from "@playwright/test";

// Reference PNGs are committed after their first controlled capture.
// Later CI runs always compare current pixels to those tracked PNGs.
for (const route of ["/", "/allocations/new", "/payments"]) {
  test("visual baseline " + route, async ({ page }) => {
    await page.goto(route);
    await page.evaluate(() => document.fonts.ready);
    const main = page.locator("#main-content");
    await expect(main).toBeVisible();
    await expect(main).toHaveScreenshot("route-" + (route.replaceAll("/", "_") || "home") + ".png", {
      animations: "disabled",
      caret: "hide",
      maxDiffPixelRatio: 0.005
    });
  });
}
