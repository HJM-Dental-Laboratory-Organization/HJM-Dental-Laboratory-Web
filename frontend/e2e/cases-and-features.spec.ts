import { test, expect } from '@playwright/test';

test.describe('In-Cases & Out-Cases Interactive Features', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/login');
    await page.locator('#email-input').fill('admin@hjmclinic.com');
    await page.locator('#password-input').fill('admin123');
    await page.getByRole('button', { name: /Sign In/i }).click();
    await expect(page.getByText(/Good day/i)).toBeVisible({ timeout: 10000 });
  });

  test('In-Cases supports dentist selection and live image attachment preview', async ({ page }) => {
    await page.goto('/in');

    // 1. Verify header
    await expect(page.getByText('In-Cases Job Orders')).toBeVisible();

    // 2. Dentist dropdown includes all options
    const dentistSelect = page.locator('select').first();
    await expect(dentistSelect).toBeVisible();
    await dentistSelect.selectOption({ index: 0 }); // "-- All Dentists (View All Cases) --"

    // 3. Test image file upload and preview
    // Create a 1x1 png image buffer
    const testImageBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
      'base64'
    );

    // Set input files on hidden file input inside dropzone
    const fileInput = page.locator('input[type="file"]').first();
    await fileInput.setInputFiles({
      name: 'dental_xray_test.png',
      mimeType: 'image/png',
      buffer: testImageBuffer,
    });

    // 4. Verify preview image is rendered
    const previewImg = page.locator('img[alt="Attachment Preview"]');
    await expect(previewImg).toBeVisible({ timeout: 5000 });
    await expect(page.getByText(/dental_xray_test\.png/i)).toBeVisible();

    // 5. Test Remove Image button
    const removeBtn = page.getByRole('button', { name: /Remove Image/i });
    await expect(removeBtn).toBeVisible();
    await removeBtn.click();
    await expect(previewImg).not.toBeVisible();
  });

  test('Out-Cases buttons provide interactive feedback and directory management', async ({ page }) => {
    await page.goto('/out');

    // 1. Verify header
    await expect(page.getByText('Out-Cases & Customer Directory')).toBeVisible();

    // 2. Test Admin button toggle
    const adminBtn = page.getByRole('button', { name: /Admin/i });
    await expect(adminBtn).toBeVisible();
    await adminBtn.click();

    // Should now show active state
    await expect(page.getByRole('button', { name: /Admin Active/i })).toBeVisible();

    // 3. Test Show ALL Customers button toggle
    const showAllBtn = page.getByRole('button', { name: /Show ALL Customers/i });
    await expect(showAllBtn).toBeVisible();
    await showAllBtn.click();

    // Should switch to Show Paginated View
    await expect(page.getByRole('button', { name: /Show Paginated View/i })).toBeVisible();
  });
});
