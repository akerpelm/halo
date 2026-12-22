import { type Page, expect, test } from '@playwright/test';
import { openPage } from './site';

const openSearch = (page: Page) =>
  expect(async () => {
    await page.keyboard.press('/');
    await expect(page.getByRole('dialog', { name: 'Search the docs' })).toBeVisible({ timeout: 300 });
  }).toPass();

test('search lists pages, then only what matches', async ({ page }) => {
  await openPage(page, '/');
  await openSearch(page);
  await expect(page.getByRole('option', { name: /^Getting started/ })).toBeVisible();
  await page.keyboard.type('drag', { delay: 40 });
  await expect(page.getByRole('option').first()).toContainText('Drag it, or place it');
  for (const option of await page.getByRole('option').allInnerTexts()) expect(option.toLowerCase()).toContain('drag');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/\/docs\/activity#place$/);
});

test('search says so when it cannot load, instead of staying blank', async ({ page }) => {
  await page.route(/search-index/, (route) => route.fulfill({ status: 404, body: '' }));
  await openPage(page, '/');
  await openSearch(page);
  await expect(page.getByText('Search could not load.')).toBeVisible();
  await page.unroute(/search-index/);
  await page.getByRole('button', { name: 'Reload the page' }).click();
  await page.locator('main#main').waitFor();
  await openSearch(page);
  await expect(page.getByRole('option').first()).toBeVisible();
});

test('a page whose files were replaced by a new release reloads itself', async ({ page }) => {
  let reloaded = false;
  await page.route('**/docs/activity', (route) => {
    reloaded = true;
    return route.continue();
  });
  await page.route(/docs-layout.*\.js/, (route) => (reloaded ? route.continue() : route.fulfill({ status: 404, body: '' })));
  await openPage(page, '/');
  await page.getByRole('link', { name: 'Read the docs' }).first().click();
  await expect(page.getByRole('heading', { level: 1, name: 'Activity' })).toBeVisible();
  expect(reloaded).toBe(true);
});
