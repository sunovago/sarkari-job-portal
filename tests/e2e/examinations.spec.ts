import { expect, test } from "@playwright/test";

test.describe("Phase 4 Results, Admit Cards & Answer Keys Routes", () => {
  const routes = [
    "/hi/results",
    "/en/results",
    "/hi/admit-cards",
    "/en/admit-cards",
    "/hi/answer-keys",
    "/en/answer-keys",
  ];

  for (const route of routes) {
    test(`renders ${route} without horizontal overflow on mobile`, async ({ page }) => {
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
