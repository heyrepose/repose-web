import { expect, test } from "@playwright/test";
import { login } from "./helpers";

test.describe("seller", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, "amara@repose.ae");
  });

  test("my listings, wallet and seller dashboard load", async ({ page }) => {
    for (const path of ["/profile/listings", "/profile/wallet", "/profile/seller"]) {
      await page.goto(path);
      await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 20_000 });
    }
  });

  test("starting to sell creates a draft and opens the details step", async ({ page }) => {
    await page.goto("/sell");
    await page.getByRole("button", { name: /women/i }).first().click();
    await page.getByRole("button", { name: /continue/i }).click();
    await expect(page).toHaveURL(/\/sell\/[0-9a-f-]{36}\/details/, { timeout: 20_000 });
  });
});
