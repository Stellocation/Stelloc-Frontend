import { test, expect } from "@playwright/test";

test("production response contains browser security headers", async ({ request }) => {
  const response = await request.get("/");
  expect(response.ok()).toBeTruthy();
  const headers = response.headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["referrer-policy"]).toBeTruthy();
});

test("lab page-load LCP and layout-shift stay within CI budgets", async ({ page }) => {
  await page.addInitScript(() => {
    const metrics = { lcp: 0, cls: 0 };
    (window as unknown as { __stellocVitals: typeof metrics }).__stellocVitals = metrics;
    new PerformanceObserver((list) => {
      const entries = list.getEntries();
      if (entries.length) metrics.lcp = entries[entries.length - 1].startTime;
    }).observe({ type: "largest-contentful-paint", buffered: true });
    new PerformanceObserver((list) => {
      for (const entry of list.getEntries()) {
        const shift = entry as PerformanceEntry & { value?: number; hadRecentInput?: boolean };
        if (!shift.hadRecentInput) metrics.cls += shift.value ?? 0;
      }
    }).observe({ type: "layout-shift", buffered: true });
  });
  await page.goto("/");
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(750);
  const metrics = await page.evaluate(() =>
    (window as unknown as { __stellocVitals: { lcp: number; cls: number } }).__stellocVitals
  );
  expect(metrics.lcp, "Largest Contentful Paint should be collected").toBeGreaterThan(0);
  expect(metrics.lcp, "CI lab LCP must not exceed 4 seconds").toBeLessThanOrEqual(4000);
  expect(metrics.cls, "Cumulative layout shift must not exceed 0.1").toBeLessThanOrEqual(0.1);
});
