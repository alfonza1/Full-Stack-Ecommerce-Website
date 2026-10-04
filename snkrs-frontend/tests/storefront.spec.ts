import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('catalog filters, empty state and shareable route survive refresh', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#/shop');
  await expect(page.locator('.product-card')).toHaveCount(16);
  if (isMobile) await page.getByRole('button', { name: 'Filters', exact: true }).click();
  await page.getByRole('radio', { name: 'Nike', exact: false }).click();
  await expect(page.getByRole('radio', { name: 'Nike', exact: false })).toBeChecked();
  await page.getByLabel('Maximum demo price').selectOption('125');
  await page.getByRole('button', { name: 'Filter size 9', exact: true }).click();
  await expect(page).toHaveURL(/brand=Nike.*max=125.*size=9/);
  await page.reload();
  await expect(page.locator('.product-card')).toHaveCount(4);
  await page.getByRole('searchbox', { name: 'Search collection' }).fill('zzzzzz');
  await expect(page.getByText('No pairs in this lane.')).toBeVisible();
  await page.getByRole('button', { name: 'Reset filters', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(16);
  await page.locator('img').evaluateAll((images) =>
    images.forEach((image) => {
      (image as HTMLImageElement).loading = 'eager';
    }),
  );
  await expect
    .poll(() =>
      page
        .locator('img')
        .evaluateAll((images) =>
          images.every(
            (image) =>
              (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth > 0,
          ),
        ),
    )
    .toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test('save, compare, size-aware bag, discount, checkout and receipt', async ({ page }) => {
  await page.goto('/#/products/jordan-1-chicago');
  await expect(page.getByRole('button', { name: 'Add to bag' })).toBeDisabled();
  await expect(
    page.getByRole('button', { name: 'US 6.5 unavailable', exact: true }),
  ).toBeDisabled();
  await page.getByRole('button', { name: 'Save pair', exact: true }).click();
  await page
    .locator('.detail-actions')
    .getByRole('button', { name: 'Compare', exact: true })
    .click();
  await page.getByRole('button', { name: 'US 9', exact: true }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await page.getByRole('button', { name: 'US 10', exact: true }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await page.getByRole('link', { name: 'Shopping bag (3)' }).click();
  await expect(page.locator('.bag-item')).toHaveCount(2);
  await page.getByRole('button', { name: 'Remove Air Jordan 1 High OG size 10 from bag' }).click();
  await page.reload();
  await expect(page.locator('.bag-item')).toHaveCount(1);
  await page.getByLabel('Have a code?').fill('ROTATION10');
  await page.getByRole('button', { name: 'Apply', exact: true }).click();
  await expect(page.locator('.summary-total')).toContainText('$324');
  await page.getByRole('link', { name: 'Try demo checkout' }).click();
  await expect(page.getByRole('button', { name: 'Place demo order' })).toBeDisabled();
  await page.getByRole('checkbox').check();
  await page.getByRole('button', { name: 'Place demo order' }).click();
  await expect(page.getByText('DEMO ORDER COMPLETE', { exact: true })).toBeVisible();
  await expect(page.locator('.order-card')).toHaveCount(1);
  await expect(page.getByRole('link', { name: 'Shopping bag (0)' })).toBeVisible();
  await page.reload();
  await expect(page.locator('.order-card')).toHaveCount(1);
  const download = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Download receipt' }).click();
  expect((await download).suggestedFilename()).toMatch(/^SNK-.+\.json$/);
  await page.goto('/#/saved');
  await expect(page.locator('.product-card')).toHaveCount(1);
  await page.goto('/#/compare');
  await expect(page.getByRole('table')).toContainText('Air Jordan 1 High OG');
});

test('assistant remembers constraints, handles no matches and restores focus', async ({ page }) => {
  await page.goto('/');
  const trigger = page.getByRole('button', { name: 'Open sneaker assistant' });
  await trigger.click();
  const input = page.getByRole('textbox', { name: 'Message the sneaker assistant' });
  await input.fill('Nike under $125 size 9');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('.chat-product')).toHaveCount(3);
  await input.fill('make it white');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('.assistant-preferences')).toContainText('up to $125');
  await expect(page.locator('.assistant-preferences')).toContainText('white');
  await input.fill('under $0');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText(/No pairs match all of those preferences/)).toBeVisible();
  await page.getByRole('button', { name: 'Reset conversation' }).click();
  await expect(page.locator('.chat-product')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).not.toBeVisible();
  await expect(trigger).toBeFocused();
});

test('corrupted or unavailable storage does not break browsing', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('snkrs.showcase.v1', '{broken'));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  await expect(page.locator('.storage-warning')).toBeVisible();
  await page.goto('/#/bag');
  await expect(page.getByText('Your bag is taking a breather.')).toBeVisible();
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('Storage blocked', 'QuotaExceededError');
    };
  });
  await page.goto('/#/products/samba-og');
  await page.getByRole('button', { name: 'US 9', exact: true }).click();
  await page.getByRole('button', { name: 'Add to bag' }).click();
  await expect(page.getByRole('link', { name: 'Shopping bag (1)' })).toBeVisible();
  await expect(page.locator('.storage-warning')).toContainText('could not save');
});

test('comparison cap, empty state, unknown product and reset confirmation', async ({ page }) => {
  await page.goto('/#/shop');
  await expect(page.locator('.product-card')).toHaveCount(16);
  for (const card of (await page.locator('.product-card').all()).slice(0, 4))
    await card.getByRole('button', { name: /^Compare/ }).click();
  await expect(page.locator('.compare-tray')).toContainText('(3/3)');
  await expect(page.locator('.toast')).toContainText('Compare up to 3');
  await page.goto('/#/products/does-not-exist');
  await expect(page.getByText('This pair got away.')).toBeVisible();
  await page.goto('/#/about');
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('button', { name: 'Keep my collection' }).click();
  await expect(page.locator('.compare-tray')).toBeVisible();
  await page.getByRole('button', { name: 'Reset demo data' }).click();
  await page.getByRole('button', { name: 'Reset everything' }).click();
  await expect(page.locator('.compare-tray')).toHaveCount(0);
});

test('core screens have no automated accessibility violations', async ({ page }) => {
  for (const route of ['/', '/#/shop', '/#/products/samba-og', '/#/bag', '/#/about']) {
    await page.goto(route);
    await page.getByRole('heading', { level: 1 }).waitFor();
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(
      results.violations.map((v) => ({ id: v.id, nodes: v.nodes.map((n) => n.target) })),
    ).toEqual([]);
  }
  await page.getByRole('button', { name: 'Open sneaker assistant' }).click();
  const dialog = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
    .analyze();
  expect(dialog.violations.map((v) => v.id)).toEqual([]);
});

test('browser tabs synchronize the saved collection', async ({ page, context }) => {
  await page.goto('/#/saved');
  const other = await context.newPage();
  await other.goto('/#/products/samba-og');
  await other.getByRole('button', { name: 'Save pair', exact: true }).click();
  await expect(page.locator('.product-card')).toHaveCount(1);
  await other.close();
});

test('blocked AI download gracefully falls back to local recommendations', async ({ page }) => {
  await page.route('**/huggingface.co/**', (route) => route.abort());
  await page.goto('/');
  await page.getByRole('button', { name: 'Open sneaker assistant' }).click();
  await page.getByText('Free AI mode & privacy').click();
  await page.getByRole('button', { name: 'Enable on-device AI' }).click();
  await expect(page.getByText(/AI couldn’t load or respond/)).toBeVisible({ timeout: 30000 });
  await page.getByRole('textbox', { name: 'Message the sneaker assistant' }).fill('under $125');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.locator('.chat-product')).toHaveCount(3);
});
