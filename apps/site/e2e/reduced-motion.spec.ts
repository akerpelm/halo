import { expect, test, type Page } from '@playwright/test';
import { mainNav, openPage } from './site';
import { lastTransition, recordViewTransitions } from './view-transitions';

const capsuleSizeWhileOpening = async (page: Page) => {
  await openPage(page, '/docs/activity');
  const demo = page.getByRole('group', { name: 'Start a job' });
  await demo.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.locator('.halo-activity').waitFor({ state: 'attached' });
  await demo.getByRole('button', { name: 'Export Q4' }).click();
  await page.locator('.halo-activity-pill').waitFor();
  await page.waitForTimeout(700);
  return page.evaluate(async () => {
    const glass = document.querySelector<HTMLElement>('.halo-activity-glass');
    document.querySelector<HTMLElement>('.halo-activity-pill')?.click();
    let scaled = false;
    for (let frame = 0; frame < 12; frame++) {
      await new Promise(requestAnimationFrame);
      scaled ||= glass?.style.transform !== '';
    }
    return scaled ? 'grows' : 'jumps';
  });
};

test.describe('with motion', () => {
  test('the activity capsule grows into its list', async ({ page }) => {
    expect(await capsuleSizeWhileOpening(page)).toBe('grows');
  });
});

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the activity capsule opens at once', async ({ page }) => {
    expect(await capsuleSizeWhileOpening(page)).toBe('jumps');
  });

  test('page transitions run instantly', async ({ page }) => {
    await recordViewTransitions(page);
    await openPage(page, '/');
    await mainNav(page).getByRole('link', { name: 'Docs', exact: true }).click();
    const record = await lastTransition(page);
    expect(record?.longestAnimationMs).toBe(0);
  });

  test('smooth scrolling is off', async ({ page }) => {
    await openPage(page, '/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
  });
});
