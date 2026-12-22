import { expect, test } from "@playwright/test";

const pbHost = process.env.NUXT_PUBLIC_POCKETBASE_HOST || "http://127.0.0.1";
const pbPort = process.env.NUXT_PUBLIC_POCKETBASE_PORT || "8090";
const pbOrigin = `${pbHost}:${pbPort}`;
const adminEmail = process.env.NUXT_POCKETBASE_ADMIN_EMAIL || "";
const adminPassword = process.env.NUXT_POCKETBASE_ADMIN_PASSWORD || "";

async function isPocketBaseUp() {
  try {
    const res = await fetch(`${pbOrigin}/api/health`);
    return res.ok;
  } catch {
    return false;
  }
}

test("admin login, dashboard, and user management CRUD", async ({ page }) => {
  test.skip(!(await isPocketBaseUp()), "PocketBase is not running");
  test.skip(!adminEmail || !adminPassword, "Admin credentials missing from .env");

  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  // 1. Sign in as superuser on /admin/login
  await page.goto("/admin/login");
  await expect(page.getByText("Admin Sign In")).toBeVisible();
  // Wait for Nuxt client hydration so @submit.prevent is bound
  await page
    .waitForFunction(
      () => (window as unknown as { useNuxtApp?: () => { isHydrating: boolean } }).useNuxtApp?.().isHydrating === false,
      null,
      { timeout: 10_000 },
    )
    .catch(() => page.waitForTimeout(500));

  await page.getByLabel("Email").fill(adminEmail);
  await page.getByLabel("Password", { exact: true }).fill(adminPassword);
  await page.getByRole("button", { name: "Login" }).click();

  // 2. Verify /admin dashboard renders with KPIs
  await page.waitForURL(/\/admin\/?$/, { timeout: 15_000 });
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible({ timeout: 10_000 });
  await expect(page.getByText("Invite-Only")).toBeVisible();
  await expect(page.getByText("Connected")).toBeVisible();

  // 3. Navigate to /admin/users and test full user lifecycle
  await page.goto("/admin/users");
  await expect(page.getByRole("heading", { name: "User Management" })).toBeVisible({ timeout: 10_000 });

  const testEmail = `e2e-${Date.now()}@example.com`;
  const testName = "E2E Test User";

  // Create user
  await page.getByRole("button", { name: "New User" }).click();
  const dialog = page.getByRole("dialog").filter({ hasText: "Create User" });
  await expect(dialog).toBeVisible();
  await dialog.getByLabel("Email").fill(testEmail);
  await dialog.getByLabel("Display Name").fill(testName);
  await dialog.getByRole("button", { name: "Create User" }).click();

  await expect(dialog).toBeHidden({ timeout: 10_000 });
  const row = page.locator("tr", { hasText: testEmail });
  await expect(row).toBeVisible({ timeout: 10_000 });
  await expect(row.getByText(testName)).toBeVisible();
  await expect(row.getByText("Verified", { exact: true })).toBeVisible();

  // Toggle verification status
  await row.getByText("Verified", { exact: true }).click();
  await expect(row.getByText("Unverified", { exact: true })).toBeVisible({ timeout: 10_000 });

  // Delete user cleanly
  await row.locator("button").last().click();
  const deleteDialog = page.getByRole("dialog").filter({ hasText: "Delete User" });
  await expect(deleteDialog.getByText(testEmail)).toBeVisible();
  await deleteDialog.getByRole("button", { name: "Delete User" }).click();
  await expect(deleteDialog).toBeHidden({ timeout: 10_000 });
  await expect(page.locator("tr", { hasText: testEmail })).toHaveCount(0);

  expect(pageErrors).toEqual([]);
});
