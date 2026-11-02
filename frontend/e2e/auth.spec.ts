import { test, expect } from '@playwright/test';

test.describe('Authentication Flow', () => {
  test('redirects unauthenticated user from protected dashboard to /login', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/.*\/login/);
    await expect(page.getByRole('heading', { name: /Dental Laboratory Management System/i })).toBeVisible();
  });

  test('shows error message on invalid credentials', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email-input').fill('wrong@hjmclinic.com');
    await page.locator('#password-input').fill('wrongpass');
    await page.getByRole('button', { name: /Sign In/i }).click();

    // Expect error feedback
    await expect(page.getByText(/Invalid credentials|failed|error/i)).toBeVisible({ timeout: 5000 });
  });

  test('successfully logs in with admin credentials and loads dashboard', async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email-input').fill('admin@hjmclinic.com');
    await page.locator('#password-input').fill('admin123');
    await page.getByRole('button', { name: /Sign In/i }).click();

    // Successfully navigates to home dashboard
    await expect(page).toHaveURL(/.*\//, { timeout: 8000 });

    // Header greeting displays Administrator / admin
    await expect(page.getByText(/Good day/i)).toBeVisible({ timeout: 5000 });
  });
});
