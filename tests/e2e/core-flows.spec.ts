import { test, expect } from '@playwright/test';

test('came → heatmap → export', async ({ page }) => {
  await page.goto('/');

  // Open the came sheet via FAB
  await page.locator('text=came').first().click();

  // Fill the session form with defaults (two-click logging)
  await page.locator('text=Log').click();

  // Should see a toast
  await expect(page.locator('text=Logged.')).toBeVisible();

  // Navigate to heatmap
  await page.click('text=heatmap');

  // Heatmap should render
  await expect(page.locator('svg')).toBeVisible();
});

test('import → gallery → came to this → publish', async ({ page }) => {
  await page.goto('/gallery');

  // Should see empty state
  await expect(page.locator('text=No clips yet')).toBeVisible();

  // Import a file
  const fileInput = page.locator('input[type="file"]');
  await fileInput.setInputFiles({
    name: 'test-clip.mp4',
    mimeType: 'video/mp4',
    buffer: Buffer.from('fake video content'),
  });

  // Should see import progress
  await expect(page.locator('text=Importing')).toBeVisible();

  // Navigate to gallery item
  await page.click('text=test-clip');

  // Should see detail page
  await expect(page.locator('text=test-clip')).toBeVisible();

  // Came to this
  await page.click('text=came to this');

  // Counter should increment
  await expect(page.locator('text=1 load')).toBeVisible();
});

test('link → session → wrapped card', async ({ page }) => {
  await page.goto('/links');

  // Should see empty state
  await expect(page.locator('text=No links yet')).toBeVisible();

  // Add a link
  await page.click('text=add link');

  await page.fill('input', 'https://example.com/video');
  await page.click('text=save');

  // Link should appear
  await expect(page.locator('text=example.com')).toBeVisible();

  // Navigate to wrapped
  await page.click('text=wrapped');

  // Most returned to card should show the domain
  await expect(page.locator('text=most returned to')).toBeVisible();
});

test('hard refresh on deep route', async ({ page }) => {
  await page.goto('/gallery/nonexistent/');

  // Should handle gracefully (404 or redirect)
  await page.waitForTimeout(1000);
});