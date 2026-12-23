import { expect, test } from '@playwright/test';
import { auditedPaths, openPage } from './site';

const widths = [320, 375, 640, 768, 1024, 1440];

for (const path of auditedPaths) {
  for (const width of widths) {
    test(`${path} has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 900 });
      await openPage(page, path);
      const overflow = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const offenders = [...document.querySelectorAll('body *')]
          .filter((el) => el.getBoundingClientRect().right > limit + 1)
          .slice(0, 5)
          .map((el) => `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 3).join('.')}`);
        return { scrollWidth: document.documentElement.scrollWidth, limit, offenders };
      });
      expect(overflow.scrollWidth, `wider than the viewport: ${overflow.offenders.join(', ')}`).toBeLessThanOrEqual(overflow.limit);
    });
  }
}

test('the docs menu scrolls by itself in a short window, and shows the current page', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 600 });
  await openPage(page, '/docs/agents');
  const menu = page.getByRole('navigation', { name: 'Docs', exact: true });
  await expect(menu.getByRole('link', { name: 'For agents' })).toBeInViewport({ ratio: 1 });
  await menu.hover();
  await page.mouse.wheel(0, -2000);
  await expect(menu.getByRole('link', { name: 'Getting started' })).toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
});
