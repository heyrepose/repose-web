import { expect, type Page } from "@playwright/test";

export const PASSWORD = "password123";

/** Logs in on the /login page with a seeded demo account. */
export async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto("/login");
  await page.getByLabel(/mobile number or email/i).fill(email);
  await page.getByLabel(/^password/i).fill(password);
  await page.getByRole("button", { name: /^log in$/i }).click();
  await expect(page).not.toHaveURL(/\/login/, { timeout: 20_000 });
}

/** Needs E2E_ADMIN_PASSWORD (the SEED_ADMIN_PASSWORD used when seeding). */
export async function adminLogin(page: Page) {
  const password = process.env.E2E_ADMIN_PASSWORD;
  if (!password) throw new Error("Set E2E_ADMIN_PASSWORD to run the admin tests");
  await page.goto("/admin/login");
  await page.locator("input[name=email]").fill("admin@repose.ae");
  await page.locator("input[name=password]").fill(password);
  await page.getByRole("button", { name: /sign in|log in/i }).click();
  await expect(page).not.toHaveURL(/\/admin\/login/, { timeout: 20_000 });
}
