import { expect, test } from "@playwright/test";
import { adminLogin } from "./helpers";

const PAGES = [
  "/admin",
  "/admin/orders",
  "/admin/customers",
  "/admin/listings",
  "/admin/reports",
  "/admin/finance",
  "/admin/staff",
  "/admin/roles",
  "/admin/activity",
  "/admin/categories",
];

// One sign-in for the whole run: the staff login endpoint is rate limited.
test("every admin page loads and fits the screen width", async ({ page }) => {
  test.setTimeout(240_000);
  await adminLogin(page);

  const problems: string[] = [];
  for (const path of PAGES) {
    await page.goto(path);
    await expect(page.getByRole("heading").first()).toBeVisible({ timeout: 20_000 });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    if (overflow > 1) problems.push(`${path} scrolls sideways by ${overflow}px`);
  }
  expect(problems).toEqual([]);
});
