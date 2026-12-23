import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("buyer", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "khalid@repose.ae");
  });

  test("buy now goes to checkout and on to Stripe", async ({ page }) => {
    await page.goto("/search");
    const card = page.locator("a[href^='/listing/']").first();
    await expect(card).toBeVisible({ timeout: 20_000 });
    await card.click();
    await page.getByRole("button", { name: /buy now/i }).first().click();
    await expect(page).toHaveURL(/\/checkout\?listingId=/);
    await expect(page.getByText(/delivery address/i).first()).toBeVisible();
    await page.getByRole("button", { name: /continue to payment/i }).click();
    await expect(page).toHaveURL(/checkout\.stripe\.com/, { timeout: 45_000 });
  });

  test("saved, bag, orders, messages and settings pages load", async ({ page }) => {
    for (const [path, heading] of [
      ["/saved", /saved/i],
      ["/cart", /bag/i],
      ["/orders", /orders/i],
      ["/messages", /messages/i],
      ["/notifications", /notifications/i],
      ["/settings", /settings/i],
      ["/profile/addresses", /address/i],
    ] as const) {
      await page.goto(path);
      await expect(page.getByRole("heading", { name: heading }).first()).toBeVisible({
        timeout: 20_000,
      });
    }
  });

  test("a message can be sent to a seller", async ({ page }) => {
    await page.goto("/search");
    const card = page.locator("a[href^='/listing/']").first();
    await expect(card).toBeVisible({ timeout: 20_000 });
    await card.click();
    await page.getByRole("button", { name: /message/i }).first().click();
    await expect(page).toHaveURL(/\/messages\//, { timeout: 20_000 });
    const text = `e2e hello ${Date.now()}`;
    await page.getByRole("textbox").last().fill(text);
    await page.getByRole("button", { name: /send/i }).click();
    await expect(page.getByText(text)).toBeVisible();
  });
});
