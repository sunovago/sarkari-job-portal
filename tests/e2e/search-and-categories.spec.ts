import { expect, test } from "@playwright/test";

test.describe("Phase 5 Categories & Global Search Routes", () => {
  const routes = [
    "/hi/qualification",
    "/en/qualification",
    "/hi/state-jobs",
    "/hi/state-jobs/uttar-pradesh",
    "/hi/departments",
    "/hi/departments/railway",
    "/hi/exams",
    "/hi/exams/ssc",
    "/hi/search",
    "/en/search",
  ];

  for (const route of routes) {
    test(`renders ${route} cleanly without horizontal overflow`, async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.goto(route);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    });
  }
});
