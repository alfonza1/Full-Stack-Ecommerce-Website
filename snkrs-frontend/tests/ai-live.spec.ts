import { expect, test } from '@playwright/test';

test('real optional AI loads and ranks catalog entries on device', async ({ page }) => {
  test.skip(
    !process.env.SNKRS_LIVE_AI,
    'Opt-in network test: downloads the public embedding model.',
  );
  test.setTimeout(210_000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Open sneaker assistant' }).click();
  await page.getByText('Free AI mode & privacy').click();
  await page.getByRole('button', { name: 'Enable on-device AI' }).click();
  await expect(page.getByText('AI ready. Matching runs privately on this device.')).toBeVisible({
    timeout: 180_000,
  });
  await page
    .getByRole('textbox', { name: 'Message the sneaker assistant' })
    .fill('comfortable sneakers under $160');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('.chat-source')).toContainText('On-device AI matching', {
    timeout: 30_000,
  });
  await expect(page.locator('.chat-product')).toHaveCount(3);
  for (const price of await page.locator('.chat-product span').allTextContents()) {
    expect(Number(price.match(/\$(\d+)/)?.[1])).toBeLessThanOrEqual(160);
  }
});
