import { expect, test } from '@playwright/test';

test('the encode worksheet starts in its empty state', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByText('Drag & drop your image file here')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Source image/ })).toBeVisible();
  await expect(page.getByRole('heading', { name: /Encoded text/ })).toHaveCount(0);
});

test('a file can be encoded and its text is measured', async ({ page }) => {
  await page.goto('/');
  await page.locator('#image-file').setInputFiles({
    name: 'pixel.png',
    mimeType: 'image/png',
    buffer: Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
      'base64',
    ),
  });

  await expect(page.getByRole('heading', { name: /Encoded text/ })).toBeVisible();
  await expect(page.getByText('image/png', { exact: true })).toBeVisible();
  await expect(page.getByText('1 × 1 px')).toBeVisible();
  await expect(page.getByRole('region', { name: /Data URI/ })).toBeVisible();
});

test('the decode worksheet starts empty and rejects invalid input', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Base64 → image/ }).click();
  const textarea = page.locator('textarea');
  await expect(textarea).toHaveValue('');
  await textarea.fill('!!! definitely not base64 !!!');
  await expect(page.getByText('That is not valid Base64')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Recovered image/ })).toHaveCount(0);
});

test('raw SVG base64 decodes as SVG in a real browser (BUG-001 regression)', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /Base64 → image/ }).click();
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="12" height="8"><rect width="12" height="8" fill="red"/></svg>';
  await page.locator('textarea').fill(Buffer.from(svg, 'utf8').toString('base64'));
  await expect(page.getByText('image/svg+xml')).toBeVisible();
  await expect(page.getByRole('heading', { name: /Recovered image/ })).toBeVisible();
});
