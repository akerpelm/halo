import AxeBuilder from '@axe-core/playwright';
import { type Page, expect, test } from '@playwright/test';
import { glassContrastFailures } from './glass-contrast';
import { applySettings, openPage } from './site';

const capsule = (page: Page) => page.locator('.halo-activity-capsule');

async function atRest(page: Page) {
  await page.evaluate(async () => {
    const box = () => JSON.stringify(document.querySelector('.halo-activity-capsule .halo-activity-glass')?.getBoundingClientRect());
    let last = box();
    for (let still = 0; still < 12; ) {
      await new Promise(requestAnimationFrame);
      const now = box();
      still = now === last ? still + 1 : 0;
      last = now;
    }
  });
}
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
  await expect(capsule(page)).toHaveAttribute('data-view', 'attention');
  await atRest(page);
  await capsule(page).getByRole('button', { name: 'Send reminders' }).click();
  await expect(page.getByText('// true')).toBeVisible();
  await scrollToChapter(page, 3);
  await expect(capsule(page)).toHaveAttribute('data-view', 'attention');
  await atRest(page);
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

test('a job of unknown length shows a travelling light and no percentage', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Sync bank' }).click();
  await expect(capsule(page).getByRole('button')).toHaveText(/^\s*Syncing with your bank\s*$/);
  const light = () => capsule(page).locator('.halo-activity-fill').evaluate((el) => (el instanceof SVGElement ? el.style.strokeDasharray : ''));
  const first = await light();
  expect(first).not.toBe('none');
  await expect.poll(light).not.toBe(first);
  await expect(capsule(page)).toContainText(/Syncing with your bank\s*\ds/, { timeout: 8_000 });
  await expect(capsule(page)).toContainText('Bank synced', { timeout: 10_000 });
});

test('the travelling light has no gap where the edge begins and ends', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Sync bank' }).click();
  const seen = await capsule(page).evaluate(async (el) => {
    const ends = { split: new Set<string>(), whole: new Set<string>() };
    const start = performance.now();
    while (performance.now() - start < 5000) {
      await new Promise(requestAnimationFrame);
      const fill = el.querySelector<SVGRectElement>('.halo-activity-fill');
      if (fill?.style.strokeDasharray) ends[Number.parseFloat(fill.style.strokeDasharray) > 0 ? 'split' : 'whole'].add(getComputedStyle(fill).strokeLinecap);
    }
    return { split: [...ends.split], whole: [...ends.whole] };
  });
  expect(seen).toEqual({ split: ['square'], whole: ['butt'] });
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

test('an agent asks for a date and a note, and uses both', async ({ page }) => {
  await openPage(page, '/');
  const section = page.locator('#agents');
  await section.getByRole('button', { name: 'Run it again' }).evaluate((el) => el.closest('.relative')?.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(capsule(page)).toHaveAttribute('data-view', 'attention', { timeout: 12_000 });
  await atRest(page);
  await capsule(page).getByRole('button', { name: 'May 19' }).click();
  await expect(section.getByText('You picked May 19')).toBeVisible();
  const field = capsule(page).getByRole('textbox', { name: 'Anything the venue should know?' });
  await field.fill('Two vegetarians');
  await field.press('Enter');
  await capsule(page).getByRole('button', { name: 'Plan ready' }).click();
  await atRest(page);
  await capsule(page).getByRole('button', { name: 'Read the plan' }).click();
  await expect(section.getByText(/Sala Norte on May 19.*Two vegetarians/)).toBeFocused();
});

test('the opening words stay clear of the capsule on a small phone', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 600 });
  await openPage(page, '/');
  await atRest(page);
  const words = await page.locator('#top p').first().boundingBox();
  const box = await capsule(page).boundingBox();
  if (!words || !box) throw new Error('hero not laid out');
  expect(box.y - words.y - words.height).toBeGreaterThan(8);
});

test('the light around the capsule follows its edge', async ({ page }) => {
  await openPage(page, '/');
  await expect(page.locator('#top .capsule-glow')).toHaveAttribute('data-lit', 'true');
  const drawn = () => page.locator('#top .capsule-glow-near .halo-activity-fill').evaluate((el) => (el instanceof SVGGraphicsElement ? Math.round(el.getBBox().width) : 0));
  await expect.poll(drawn).toBeGreaterThan(100);
});

test('the ring closes at speed when a job finishes', async ({ page }) => {
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Sync bank' }).click();
  const last = await page.evaluate(async () => {
    let lastOpen = 0;
    const start = performance.now();
    while (performance.now() - start < 14_000) {
      const now = await new Promise<number>(requestAnimationFrame);
      const fill = document.querySelector<SVGRectElement>('.halo-activity-segment[data-status="done"] .halo-activity-fill');
      const drawn = fill?.style.strokeDasharray;
      if (drawn === 'none') return lastOpen ? now - lastOpen : Number.POSITIVE_INFINITY;
      if (Number.parseFloat(drawn?.split(/[ ,]+/)[2] ?? '') < 92) lastOpen = now;
    }
    return Number.POSITIVE_INFINITY;
  });
  expect(last).toBeLessThan(400);
});

test('the new words stay in the middle of the card while it shrinks', async ({ page }) => {
  await openPage(page, '/');
  await scrollToChapter(page, 3);
  await expect(capsule(page)).toHaveAttribute('data-view', 'attention');
  await page.waitForTimeout(800);
  const drift = await page.evaluate(async () => {
    window.scrollTo({ top: 4 * window.innerHeight, behavior: 'instant' });
    const seen: number[] = [];
    const start = performance.now();
    while (performance.now() - start < 1500) {
      await new Promise(requestAnimationFrame);
      const glass = document.querySelector('#top .halo-activity-glass')?.getBoundingClientRect();
      const pill = document.querySelector('#top .halo-activity-pill')?.getBoundingClientRect();
      if (glass && pill && glass.height > pill.height * 1.2) seen.push(Math.abs(glass.top + glass.height / 2 - pill.top - pill.height / 2));
    }
    return { frames: seen.length, worst: Math.max(...seen) };
  });
  expect(drift.frames).toBeGreaterThan(2);
  expect(drift.worst).toBeLessThan(4);
});

test('the story capsule leaves with its last chapter, before the next section', async ({ page }) => {
  await openPage(page, '/');
  for (const past of [0, 0.2, 0.4, 0.55]) {
    await scrollToChapter(page, 4 + past);
    await page.waitForTimeout(150);
    const gap = await page.evaluate(() => {
      const box = document.querySelector('#top .halo-activity-capsule')?.getBoundingClientRect();
      const code = [...document.querySelectorAll('#top code')].at(-1)?.getBoundingClientRect();
      return box && code ? code.top - box.bottom : null;
    });
    if (gap !== null) expect(gap).toBeGreaterThan(0);
    else expect(past).toBeGreaterThan(0.4);
  }
});

test('a circle is round, and its size, corners and edge follow the playground', async ({ page }) => {
  await openPage(page, '/playground');
  const preview = page.getByRole('region', { name: 'Activity preview' });
  const box = async () => {
    const { width = 0, height = 0 } = (await capsule(page).boundingBox()) ?? {};
    return [Math.round(width), Math.round(height)];
  };
  await expect(capsule(page)).toHaveAttribute('data-view', 'pill');
  await expect(capsule(page)).toBeInViewport({ ratio: 1 });
  await page.getByRole('group', { name: 'Shape' }).getByText('Circle', { exact: true }).click();
  await page.getByLabel('Height when closed').fill('64');
  await expect.poll(box).toEqual([64, 64]);
  await page.getByLabel('Corners').fill('6');
  await page.getByLabel('Edge', { exact: true }).fill('5');
  await expect(preview.locator('.halo-activity-capsule .halo-activity-track').first()).toHaveCSS('stroke-width', '5px');
  await atRest(page);
  await capsule(page).getByRole('button').click();
  await expect(preview.locator('.halo-activity-glass')).toHaveCSS('border-top-left-radius', '6px');
  await expect(page.locator('pre').filter({ hasText: "'--halo-activity-size': '64px'" })).toBeVisible();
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

test('every button in the open list stays on one line at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const jobs = await openDemo(page);
  await jobs.getByRole('button', { name: 'Sync bank' }).click();
  await capsule(page).getByRole('button').click();
  await expect(capsule(page).getByRole('button', { name: 'Clear finished' })).toBeVisible({ timeout: 15_000 });
  await atRest(page);
  const lines = await capsule(page)
    .locator('.halo-activity-quiet')
    .evaluateAll((buttons) =>
      buttons.map((button) => {
        const range = document.createRange();
        range.selectNodeContents(button);
        return range.getClientRects().length;
      }),
    );
  expect(lines).toEqual([1, 1, 1]);
});
