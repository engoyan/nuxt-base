import { expect, test } from "@playwright/test";

test("home page renders cleanly with no page errors", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const response = await page.goto("/");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(pageErrors).toEqual([]);
});

test("login page works with signup disabled by default", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const response = await page.goto("/login");
  expect(response?.status()).toBe(200);

  await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign Up" })).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});

test("admin login page renders without signup option", async ({ page }) => {
  const pageErrors: string[] = [];
  page.on("pageerror", (err) => pageErrors.push(err.message));

  const response = await page.goto("/admin/login");
  expect(response?.status()).toBe(200);

  await expect(page.getByText("Admin Sign In")).toBeVisible();
  await expect(page.getByRole("button", { name: "Sign Up" })).toHaveCount(0);
  expect(pageErrors).toEqual([]);
});
