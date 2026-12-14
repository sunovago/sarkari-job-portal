import { expect, test } from "@playwright/test";

test.describe("Phase 3 Job Listing Routes", () => {
  test("renders /hi/latest-jobs and /en/jobs cleanly on mobile and desktop", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/hi/latest-jobs");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    const mobileOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(mobileOverflow).toBe(false);

    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/en/jobs");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});
