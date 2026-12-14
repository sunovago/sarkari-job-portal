import { expect, test } from "@playwright/test";

const VIEWPORTS = [
  { name: "mobile-320", width: 320, height: 640 },
  { name: "mobile-360", width: 360, height: 740 },
  { name: "mobile-375", width: 375, height: 812 },
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "desktop-1280", width: 1280, height: 800 },
];

test.describe("Phase 2 Portal Homepage", () => {
  test("redirects root to /hi, switches to /en, toggles theme, and submits search", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/hi$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "hi");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();

    // Switch language to English
    await page.getByRole("button", { name: /Switch language|भाषा बदलें/i }).click();
    await expect(page).toHaveURL(/\/en$/);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");

    // Toggle theme
    const themeToggle = page.getByRole("button", { name: /Toggle theme|थीम बदलें/i });
    await themeToggle.click();

    // Search interaction
    const searchInput = page.getByRole("searchbox");
    await searchInput.fill("SSC CGL");
    await page.getByRole("button", { name: /^Search$/i }).click();
    await expect(page.getByRole("status")).toBeVisible();
  });

  for (const vp of VIEWPORTS) {
    test(`renders cleanly without horizontal overflow at ${vp.name} (${vp.width}px)`, async ({
      page,
    }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto("/hi");
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
    });
  }
});
