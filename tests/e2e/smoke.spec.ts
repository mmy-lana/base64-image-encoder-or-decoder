import { expect, test } from '@playwright/test';

test('encoder tab starts in its empty state', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Drag & drop your image file here')).toBeVisible();
  await expect(page.getByText('Generated Base64 Output')).toHaveCount(0);
});

test('decoder tab starts empty and reports invalid input', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Base64 to Image (Decoder)').click();
  const textarea = page.locator('textarea');
  await expect(textarea).toHaveValue('');
  await textarea.fill('!!! definitely not base64 !!!');
  await expect(page.getByText('Invalid string sequence')).toBeVisible();
});

test('raw SVG base64 decodes as SVG in a real browser (BUG-001 regression)', async ({ page }) => {
  await page.goto('/');
  await page.getByText('Base64 to Image (Decoder)').click();
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="8"><rect width="12" height="8" fill="red"/></svg>';
  await page.locator('textarea').fill(btoa(svg));
  await expect(page.getByText('image/svg+xml')).toBeVisible();
});
