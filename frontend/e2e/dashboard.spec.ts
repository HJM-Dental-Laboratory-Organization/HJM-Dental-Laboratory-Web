import { test, expect } from '@playwright/test';

test.describe('Dashboard & Navigation Flow', () => {
  test.beforeEach(async ({ page }) => {
    // Quick login before each test
    await page.goto('/login');
    await page.locator('#email-input').fill('admin@hjmclinic.com');
    await page.locator('#password-input').fill('admin123');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByText(/Good day/i)).toBeVisible({ timeout: 10000 });
  });

  test('displays dashboard header, live clock, and KPI summary stats', async ({ page }) => {
    // Check greeting header
    await expect(page.getByText(/Good day/i)).toBeVisible();

    // Check live time badge exists
    await expect(page.getByText(/Live Time/i)).toBeVisible();

    // Check KPI cards
    await expect(page.getByText(/Total Cases/i).first()).toBeVisible();
    await expect(page.getByText(/Accepted/i).first()).toBeVisible();
    await expect(page.getByText(/Pending/i).first()).toBeVisible();
    await expect(page.getByText(/Declined/i).first()).toBeVisible();

    // Ensure red "Failed to load dashboard data" alert is NOT present
    await expect(page.getByText('Failed to load dashboard data')).not.toBeVisible();
  });

  test('sidebar navigation switches pages cleanly', async ({ page }) => {
    // Click In-Cases in sidebar
    await page.locator('span', { hasText: 'In-Cases' }).first().click();
    await expect(page).toHaveURL(/.*\/in/);
    await expect(page.getByText('In-Cases Job Orders')).toBeVisible();

    // Click Out-Cases
    await page.locator('span', { hasText: 'Out-Cases' }).first().click();
    await expect(page).toHaveURL(/.*\/out/);
    await expect(page.getByText('Out-Cases & Customer Directory')).toBeVisible();

    // Click Price List
    await page.locator('span', { hasText: 'Price List' }).first().click();
    await expect(page).toHaveURL(/.*\/prices/);
    await expect(page.getByText('Price List').first()).toBeVisible();
  });
});
