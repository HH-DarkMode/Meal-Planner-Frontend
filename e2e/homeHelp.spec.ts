import { expect, test } from "@playwright/test";

test("home guide explains profile setup, meal planning, favourites and nutrition data", async ({ page }) => {
  await page.route("**/api/auth/me", (route) => route.fulfill({ status: 401, body: "" }));

  await page.goto("/");

  const guide = page.locator("details.home-help");
  await expect(guide.locator("summary")).toHaveText("How the app works");
  await guide.locator("summary").click();

  await expect(guide).toHaveAttribute("open", "");
  await expect(guide).toContainText("Start with your Profile");
  await expect(guide).toContainText("Open Meal plan");
  await expect(guide).toContainText("My recipes");
  await expect(guide).toContainText("Fineli");
  await expect(guide).toContainText("Diet not guaranteed");
});
