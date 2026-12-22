import AxeBuilder from '@axe-core/playwright';
import { type Page, expect, test } from '@playwright/test';
import { glassContrastFailures } from './glass-contrast';
import { applySettings, openPage } from './site';

const capsule = (page: Page) => page.locator('.halo-activity-capsule');
const scrollToChapter = (page: Page, index: number) => page.evaluate((i) => window.scrollTo({ top: i * window.innerHeight, behavior: 'instant' }), index);

async function openDemo(page: Page) {
  await openPage(page, '/docs/activity');
  const jobs = page.getByRole('group', { name: 'Start a job' });
  await jobs.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.locator('.halo-activity').waitFor({ state: 'attached' });
  await page.locator('.halo-activity').evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  return jobs;
}

test('the home story runs, asks, fails and finishes as it scrolls', async ({ page }) => {
  await openPage(page, '/');
  await expect(capsule(page)).toHaveAttribute('data-view', 'pill');
  await scrollToChapter(page, 2);
  await capsule(page).getByRole('button', { name: 'Send reminders' }).click();
  await expect(page.getByText('// true')).toBeVisible();
  await scrollToChapter(page, 3);
  await capsule(page).getByRole('button', { name: 'Use the new address' }).click();
  await expect(capsule(page)).toContainText('3 reminders sent');
  await scrollToChapter(page, 2);
  await expect(page.getByText('// waiting for you')).toBeVisible();
});

test('the ring follows the glass exactly, small and open', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Send reminders' }).click();
  for (const view of ['pill', 'attention']) {
    await expect(capsule(page)).toHaveAttribute('data-view', view);
    await expect
      .poll(() =>
        capsule(page).evaluate((el) => {
          const glass = el.querySelector('.halo-activity-glass');
          const ring = el.querySelector('.halo-activity-track');
          if (!glass || !ring) return null;
          const [radius, rx, ry] = [getComputedStyle(glass).borderTopLeftRadius, getComputedStyle(ring).rx, getComputedStyle(ring).ry].map(Number.parseFloat);
          return [Math.min(radius ?? 0, el.clientHeight / 2) - (rx ?? 0), (rx ?? 0) - (ry ?? 0)];
        }),
      )
      .toEqual([1.25, 0]);
  }
});

test('the content never shows outside the glass while the capsule opens', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Export Q4' }).click();
  await page.waitForTimeout(600);
  const { frames, spill, clip } = await capsule(page).evaluate(async (el) => {
    const glass = el.querySelector('.halo-activity-glass');
    const content = el.querySelector<HTMLElement>('.halo-activity-content');
    const pill = el.querySelector<HTMLElement>('.halo-activity-pill');
    if (!glass || !content || !pill) throw new Error('capsule not rendered');
    pill.click();
    let frames = 0;
    let spill = 0;
    const start = performance.now();
    while (performance.now() - start < 1500) {
      await new Promise(requestAnimationFrame);
      const [outer, inner, style] = [glass.getBoundingClientRect(), content.getBoundingClientRect(), getComputedStyle(content)];
      if (Number(style.opacity) === 0 || style.clipPath === 'none') continue;
      frames += 1;
      const bottom = Number(style.clipPath.match(/inset\(0px 0px ([\d.]+)px/)?.[1] ?? 0) * (inner.width / content.offsetWidth);
      spill = Math.max(spill, outer.left - inner.left, inner.right - outer.right, outer.top - inner.top, inner.bottom - bottom - outer.bottom);
    }
    return { frames, spill, clip: getComputedStyle(content).clipPath };
  });
  expect(frames).toBeGreaterThan(0);
  expect(spill).toBeLessThan(1);
  expect(clip).toBe('none');
});

test('dragging shows the spot, lands there and does not open the list', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Export Q4' }).click();
  await page.waitForTimeout(600);
  const from = await capsule(page).boundingBox();
  const area = await page.locator('.halo-activity').boundingBox();
  if (!from || !area) throw new Error('capsule not laid out');
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(area.x + area.width - 60, area.y + 60, { steps: 12 });
  await expect(page.locator('.halo-activity-spot')).toHaveCount(6);
  await expect(page.locator('.halo-activity-spot[data-near]')).toHaveAttribute('data-x', 'right');
  await page.waitForTimeout(80);
  await page.mouse.up();
  await expect(page.locator('.halo-activity')).toHaveAttribute('data-x', 'right');
  await expect(page.locator('.halo-activity')).toHaveAttribute('data-y', 'top');
  await expect(capsule(page)).toHaveAttribute('data-view', 'pill');
  await expect
    .poll(async () => {
      const at = await capsule(page).boundingBox();
      return at && [Math.round(at.x + at.width - area.x - area.width), Math.round(at.y - area.y)];
    })
    .toEqual([0, 0]);
});

test('an agent asks for a date and uses the answer', async ({ page }) => {
  await openPage(page, '/');
  const section = page.locator('#agents');
  await section.getByRole('button', { name: 'Run it again' }).evaluate((el) => el.closest('.relative')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await capsule(page).getByRole('button', { name: 'May 19' }).click({ timeout: 12_000 });
  await expect(section.getByText('You picked May 19')).toBeVisible();
  await capsule(page).getByRole('button', { name: 'Plan ready' }).click();
  await capsule(page).getByRole('button', { name: 'Read the plan' }).click();
  await expect(section.getByText(/Sala Norte on May 19/)).toBeFocused();
});

test('the position picker and the capsule stay in step', async ({ page }) => {
  await openPage(page, '/');
  const picker = page.getByRole('group', { name: 'Capsule position' });
  await picker.evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  const corner = picker.getByRole('button', { name: 'Top right' });
  await corner.click();
  await expect(corner).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('#position .halo-activity')).toHaveAttribute('data-x', 'right');
  await expect(page.locator('#position .halo-activity')).toHaveAttribute('data-y', 'top');
});

test('the capsule moves from the keyboard', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Export Q4' }).click();
  await page.keyboard.press('Alt+KeyJ');
  await page.keyboard.press('Enter');
  const move = page.getByRole('button', { name: 'Move', exact: true });
  await move.focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.halo-activity')).toHaveAttribute('data-x', 'left');
  await expect(move).toBeFocused();
});

for (const look of [
  { world: 'dichroic', theme: 'light' },
  { world: 'dichroic', theme: 'dark' },
  { world: 'smoked', theme: 'light' },
  { world: 'midnight', theme: 'dark' },
] as const) {
  test(`an open question is readable and has no axe violations in ${look.world} ${look.theme}`, async ({ page }) => {
    await applySettings(page, look);
    const jobs = await openDemo(page);
    await jobs.getByRole('button', { name: 'Send reminders' }).click();
    await expect(capsule(page)).toHaveAttribute('data-view', 'attention');
    await page.waitForTimeout(700);
    expect(await page.evaluate(glassContrastFailures)).toEqual([]);
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice']).analyze();
    expect(results.violations.map((v) => v.id)).toEqual([]);
  });
}
