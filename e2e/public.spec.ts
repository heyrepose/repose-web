import { expect, test } from "@playwright/test";

test("home feed renders products and category links", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("a[href^='/listing/']").first()).toBeVisible();
  await expect(page.locator("a[href^='/category/']").first()).toBeVisible();
});

test("search returns results and opens a listing", async ({ page }) => {
  await page.goto("/search");
  const card = page.locator("a[href^='/listing/']").first();
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.click();
  await expect(page).toHaveURL(/\/listing\//);
  await expect(page.getByText(/AED/).first()).toBeVisible();
});

test("guest gets the login dialog when buying", async ({ page }) => {
  await page.goto("/search");
  const card = page.locator("a[href^='/listing/']").first();
  await expect(card).toBeVisible({ timeout: 20_000 });
  await card.click();
  await page.getByRole("button", { name: /buy now/i }).first().click();
  await expect(page.getByRole("heading", { name: /welcome back/i })).toBeVisible();
});
