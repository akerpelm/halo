import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ActivityCapsule, type ActivityJob, activity } from '../src/activity';
import { ALL_POSITIONS, nearestPosition, nextPosition } from '../src/activity/capsule/positions';
import { latestBatch, nextInLine, summarise, visibleSegments } from '../src/activity/capsule/summary';
import { defaultLabels } from '../src/activity/look/labels';
import { createSegmentMotion, sectionAt } from '../src/activity/ring/segment-motion';
import { activityStore } from '../src/activity/store/activity-store';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
  window.matchMedia = (query: string) =>
    ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
});

afterEach(() => {
  cleanup();
  for (const job of activityStore.getSnapshot()) activityStore.remove(job.id);
});

const jobs = () => activityStore.getSnapshot();
const start = (title: string, options?: Parameters<typeof activity>[1]) => {
  let job: ActivityJob | undefined;
  act(() => {
    job = activity(title, options);
  });
  if (!job) throw new Error('job not started');
  return job;
};

describe('activity()', () => {
  it('clamps progress and ignores it once the job is done', () => {
    const job = activity('Export');
    job.progress(4);
    expect(jobs()[0]?.progress).toBe(1);
    job.progress(Number.NaN);
    expect(jobs()[0]?.progress).toBe(0);
    job.done('Ready');
    job.progress(0.2);
    expect(jobs()[0]).toMatchObject({ status: 'done', title: 'Ready', progress: 0 });
  });

  it('keeps a question open while other progress arrives', () => {
    const job = activity('Reminders');
    void job.ask('Send?');
    job.progress(0.5);
    expect(jobs()[0]).toMatchObject({ status: 'asking', progress: 0.5 });
  });

  it.each([
    ['the job is done', (job: ActivityJob) => job.done('Done')],
    ['the job fails', (job: ActivityJob) => job.fail('Failed')],
    ['the job is dismissed', (job: ActivityJob) => job.dismiss()],
    ['another question replaces it', (job: ActivityJob) => void job.ask('Another?')],
  ])('answers false when %s before anyone replies', async (_, end) => {
    const job = activity('Reminders');
    const answer = job.ask('Send?');
    end(job);
    await expect(answer).resolves.toBe(false);
  });

  it('answers false at once when the job has already gone', async () => {
    const job = activity('Reminders');
    job.dismiss();
    await expect(job.ask('Send?')).resolves.toBe(false);
  });

  it('goes back to its running title on retry, then calls retry once', () => {
    const retry = vi.fn();
    const job = activity('Importing');
    job.fail('Import stopped', { retry });
    activityStore.retry(jobs()[0]?.id ?? 0);
    activityStore.retry(jobs()[0]?.id ?? 0);
    expect(jobs()[0]).toMatchObject({ status: 'running', title: 'Importing' });
    expect(retry).toHaveBeenCalledOnce();
  });

  it('starts a new batch only when nothing is live', () => {
    const first = activity('one');
    activity('two').done('two done');
    expect(latestBatch(jobs()).map((job) => job.title)).toEqual(['one', 'two done']);
    first.done('one done');
    activity('three');
    expect(latestBatch(jobs()).map((job) => job.title)).toEqual(['three']);
    expect(jobs()).toHaveLength(3);
  });
});

describe('summary', () => {
  it('says what one waiting job needs, and how many are waiting when there are more', () => {
    const [a, b] = [activity('a'), activity('b')];
    void b.ask('Continue?');
    expect(summarise(jobs(), defaultLabels)).toMatchObject({ status: 'asking', text: 'Continue?', action: 'Answer' });
    a.fail('a stopped');
    expect(summarise(jobs(), defaultLabels)).toMatchObject({ status: 'asking', text: '2 need you', action: 'Review' });
    b.done('b done');
    expect(summarise(jobs(), defaultLabels)).toMatchObject({ status: 'failed', text: 'a stopped', action: 'Review' });
  });

  it('keeps the job that has waited longest in front when another starts waiting', () => {
    const [a, b] = [activity('a'), activity('b')];
    b.fail('b stopped');
    a.fail('a stopped');
    expect(nextInLine(jobs())?.title).toBe('b stopped');
  });

  it('counts finished jobs instead of averaging progress', () => {
    activity('a').progress(0.9);
    activity('b');
    activity('c').done('c done');
    expect(summarise(jobs(), defaultLabels)).toMatchObject({ status: 'running', text: '2 running', note: '1 of 3 finished' });
  });

  it('shows five sections at most, keeping the ones that need attention and their order', () => {
    const all = Array.from({ length: 8 }, (_, i) => activity(`job ${i}`));
    all[7]?.fail('job 7 stopped');
    all[0]?.done('job 0 done');
    expect(visibleSegments(jobs()).map((job) => job.title)).toEqual(['job 1', 'job 2', 'job 3', 'job 4', 'job 7 stopped']);
  });

  it('gives every job an equal section that does not overlap the next', () => {
    const sections = [0, 1, 2].map((index) => sectionAt(index, 3));
    expect(new Set(sections.map((s) => s.length.toFixed(6))).size).toBe(1);
    expect((sections[0]?.start ?? 0) + (sections[0]?.length ?? 0)).toBeLessThan(sections[1]?.start ?? 0);
  });

  it('closes the ring for one finished job, and keeps the gaps between several', () => {
    const finished = (count: number) => {
      const drawn = { track: '', fill: '' };
      const motion = createSegmentMotion(sectionAt(0, count), false, (track, fill) => Object.assign(drawn, { track, fill }));
      motion.fillTo(1, true);
      return drawn;
    };
    expect(finished(1)).toEqual({ track: 'none', fill: 'none' });
    expect(finished(2).track).not.toBe('none');
    expect(finished(2).fill).not.toBe('none');
  });
});

describe('typed replies', () => {
  const ask = (options?: Parameters<ReturnType<typeof activity>['askText']>[1]) => {
    render(<ActivityCapsule />);
    const job = start('Planning');
    const answered = vi.fn();
    act(() => void job.askText('Anything to add?', options).then(answered));
    return { job, answered, field: () => screen.getByRole<HTMLTextAreaElement>('textbox', { name: 'Anything to add?' }) };
  };

  it('sends the trimmed text on Enter, and not on Shift+Enter, while composing, or when empty', async () => {
    const { answered, field } = ask();
    fireEvent.keyDown(field(), { key: 'Enter' });
    fireEvent.change(field(), { target: { value: '  Two vegetarians ' } });
    fireEvent.keyDown(field(), { key: 'Enter', shiftKey: true });
    fireEvent.keyDown(field(), { key: 'Enter', isComposing: true });
    expect(jobs()[0]?.status).toBe('asking');
    await act(async () => void fireEvent.keyDown(field(), { key: 'Enter' }));
    expect(answered).toHaveBeenCalledExactlyOnceWith('Two vegetarians');
    expect(jobs()[0]?.status).toBe('running');
  });

  it('keeps what was typed when it is put aside', () => {
    const { field } = ask();
    fireEvent.change(field(), { target: { value: 'Half a thought' } });
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    fireEvent.click(screen.getByRole('button', { name: 'Anything to add? Answer' }));
    expect(field().value).toBe('Half a thought');
  });

  it('sends a suggestion in one press', async () => {
    const { answered } = ask({ suggestions: ['No, that is all'] });
    await act(async () => void fireEvent.click(screen.getByRole('button', { name: 'No, that is all' })));
    expect(answered).toHaveBeenCalledWith('No, that is all');
  });

  it('gives null when the job ends before anyone replies', async () => {
    const { job, answered } = ask();
    await act(async () => job.dismiss());
    expect(answered).toHaveBeenCalledWith(null);
  });
});

describe('what a question shows', () => {
  it('lists facts, reads them out, and can favour neither answer', async () => {
    render(<ActivityCapsule />);
    const job = start('Paying');
    act(() => void job.ask('Send the payment?', { facts: [{ label: 'To', value: 'Ana' }], emphasis: 'none' }));
    expect(screen.getByRole('term').textContent).toBe('To');
    expect(screen.getByRole('definition').textContent).toBe('Ana');
    expect(document.querySelector('.halo-activity-button[data-primary]')).toBeNull();
    expect(await screen.findByText('Send the payment? To: Ana.')).toBeTruthy();
  });

  it('can be taken back, which goes back to running without touching a newer question', async () => {
    const job = start('Paying');
    const controller = new AbortController();
    const first = job.ask('Old?', { signal: controller.signal });
    act(() => controller.abort());
    expect(await first).toBe(false);
    expect(jobs()[0]?.status).toBe('running');
    act(() => void job.ask('New?'));
    expect(await job.ask('Too late?', { signal: controller.signal })).toBe(false);
    expect(jobs()[0]?.question?.text).toBe('New?');
  });
});

describe('look', () => {
  const view = () => document.querySelector<HTMLElement>('.halo-activity-capsule')?.dataset.view;

  it('is a circle with its words kept for screen readers, and grows into words when set aside', () => {
    render(<ActivityCapsule shape="circle" />);
    const job = start('Exporting');
    act(() => job.progress(0.42));
    expect(view()).toBe('circle');
    expect(screen.getByRole('button', { name: 'Exporting 42%' })).toBeTruthy();
    act(() => job.fail('Export stopped'));
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(view()).toBe('pill');
    expect(screen.getByRole('button', { name: 'Export stopped Review' })).toBeTruthy();
  });

  it('takes other words, icons, classes, colours and closed contents', () => {
    const { container, rerender } = render(
      <ActivityCapsule labels={{ close: 'Fermer' }} icons={{ running: <b data-testid="mark" /> }} classNames={{ card: 'my-card' }} coat={['red', 'green', 'blue']} radius={4} />,
    );
    start('Exporting');
    expect(screen.getByTestId('mark')).toBeTruthy();
    const style = container.querySelector<HTMLElement>('.halo-activity')?.style;
    expect(style?.getPropertyValue('--halo-coat-b')).toBe('green');
    expect(style?.getPropertyValue('--halo-activity-radius')).toBe('4px');
    fireEvent.click(screen.getByRole('button', { name: 'Exporting' }));
    expect(screen.getByRole('group', { name: 'Activity' }).className).toContain('my-card');
    fireEvent.click(screen.getByRole('button', { name: 'Fermer' }));
    rerender(<ActivityCapsule renderClosed={({ text, running }) => `${running}: ${text}`} />);
    expect(screen.getByRole('button', { name: '1: Exporting' })).toBeTruthy();
  });
});

describe('<ActivityCapsule />', () => {
  it('renders an empty landmark on the server even when jobs exist', () => {
    activity('Export');
    const html = renderToString(<ActivityCapsule />);
    expect(html).toContain('Activity (alt+J)');
    expect(html).not.toContain('Export');
  });

  it('asks, and returns the answer of the button that was pressed', async () => {
    render(<ActivityCapsule />);
    const job = start('Reminders');
    let answer: Promise<boolean> | undefined;
    act(() => {
      answer = job.ask('Send to 3 clients?', { confirm: 'Send reminders', deny: 'Don’t send' });
    });
    fireEvent.click(screen.getByRole('button', { name: 'Send reminders' }));
    await expect(answer).resolves.toBe(true);
    expect(jobs()[0]?.status).toBe('running');
  });

  it('does not move focus when a question appears while someone is typing', () => {
    render(
      <>
        <input aria-label="Name" />
        <ActivityCapsule />
      </>,
    );
    screen.getByLabelText('Name').focus();
    const job = start('Reminders');
    act(() => void job.ask('Send?'));
    expect(document.activeElement).toBe(screen.getByLabelText('Name'));
  });

  it('puts a question aside with Escape without answering it', () => {
    render(<ActivityCapsule />);
    const job = start('Reminders');
    const answered = vi.fn();
    act(() => void job.ask('Send?').then(answered));
    fireEvent.keyDown(screen.getByRole('button', { name: 'Yes' }), { key: 'Escape' });
    expect(screen.queryByRole('button', { name: 'Yes' })).toBeNull();
    expect(jobs()[0]?.status).toBe('asking');
    fireEvent.click(screen.getByRole('button', { name: 'Send? Answer' }));
    expect(screen.getByRole('button', { name: 'Yes' })).toBeTruthy();
    expect(answered).not.toHaveBeenCalled();
  });

  it('moves focus into the list, keeps it there when a row button goes, and returns it once cleared', () => {
    render(
      <StrictMode>
        <button type="button">Export</button>
        <ActivityCapsule />
      </StrictMode>,
    );
    const origin = screen.getByRole('button', { name: 'Export' });
    origin.focus();
    const job = start('Importing');
    act(() => job.fail('Import stopped', { retry: () => undefined }));
    const later = screen.getByRole('button', { name: 'Later' });
    later.focus();
    fireEvent.click(later);
    const pill = screen.getByRole('button', { name: 'Import stopped Review' });
    expect(document.activeElement).toBe(pill);
    act(() => job.update('Importing'));
    fireEvent.click(screen.getByRole('button', { name: 'Importing' }));
    act(() => job.fail('Import stopped', { retry: () => undefined }));
    const list = screen.getByRole('group', { name: 'Activity' });
    expect(document.activeElement).toBe(list);

    const retry = screen.getByRole('button', { name: 'Try again' });
    retry.focus();
    fireEvent.click(retry);
    expect(document.activeElement).toBe(list);

    act(() => job.done('Imported'));
    const clear = screen.getByRole('button', { name: 'Clear finished' });
    clear.focus();
    fireEvent.click(clear);
    expect(document.activeElement).toBe(origin);
  });

  it('opens by itself when a job fails, with the buttons that settle it', () => {
    const retry = vi.fn();
    render(<ActivityCapsule />);
    const job = start('Importing');
    act(() => job.fail('Import stopped', { detail: 'Row 214 has no email', retry, retryLabel: 'Skip row 214' }));
    expect(screen.getByRole('group', { name: 'Import stopped' }).textContent).toContain('Row 214 has no email');
    fireEvent.click(screen.getByRole('button', { name: 'Skip row 214' }));
    expect(retry).toHaveBeenCalledOnce();
    expect(screen.getByRole('button', { name: 'Importing' })).toBeTruthy();
  });

  it('shrinks a set-aside failure to a capsule that says to review it, and opens again for a new one', () => {
    render(<ActivityCapsule />);
    const job = start('Importing');
    act(() => job.fail('Import stopped'));
    fireEvent.click(screen.getByRole('button', { name: 'Later' }));
    expect(screen.getByRole('button', { name: 'Import stopped Review' })).toBeTruthy();
    const other = start('Exporting');
    act(() => other.fail('Export stopped'));
    expect(screen.getByRole('group', { name: 'Export stopped' })).toBeTruthy();
  });

  it('cancels a job from the list', () => {
    const onCancel = vi.fn();
    render(<ActivityCapsule />);
    start('Export', { onCancel });
    fireEvent.click(screen.getByRole('button', { name: 'Export' }));
    fireEvent.click(screen.getByRole('button', { name: 'Cancel: Export' }));
    expect(onCancel).toHaveBeenCalledOnce();
    expect(jobs()).toHaveLength(0);
  });

  it('announces failures assertively and progress not at all', () => {
    vi.useFakeTimers();
    const { container } = render(<ActivityCapsule />);
    const read = (politeness: string) => container.querySelector(`[aria-live="${politeness}"]`)?.textContent;
    const job = start('Importing');
    act(() => vi.advanceTimersByTime(100));
    expect(read('polite')).toBe('Importing.');
    act(() => job.progress(0.5));
    act(() => vi.advanceTimersByTime(100));
    expect(read('polite')).toBe('Importing.');
    act(() => job.fail('Import stopped', { detail: 'Row 214 has no email' }));
    act(() => vi.advanceTimersByTime(100));
    expect(read('assertive')).toBe('Import stopped. Row 214 has no email.');
    act(() => void job.ask('Skip it?', { detail: 'The rest is fine.' }));
    act(() => vi.advanceTimersByTime(100));
    expect(read('polite')).toBe('Skip it? The rest is fine.');
    vi.useRealTimers();
  });
});

describe('moving the capsule', () => {
  const area = { left: 0, top: 0, width: 1000, height: 800 };
  const size = { width: 200, height: 50 };
  const root = () => screen.getByRole('region');

  const drag = (to: { x: number; y: number }) => {
    const pill = screen.getByRole('button');
    const pointer = (x: number, y: number, timeStamp: number) => ({ pointerId: 1, pointerType: 'mouse', button: 0, buttons: 1, clientX: x, clientY: y, timeStamp });
    fireEvent.pointerDown(pill, pointer(500, 700, 0));
    fireEvent.pointerMove(pill, pointer(520, 690, 10));
    fireEvent.pointerMove(pill, pointer(to.x, to.y, 20));
    const spot = document.querySelector<HTMLElement>('.halo-activity-spot[data-near]')?.dataset;
    const aim = spot && `${spot.y}-${spot.x}`;
    fireEvent.pointerUp(pill, pointer(to.x, to.y, 400));
    fireEvent.click(pill, { detail: 1 });
    return aim;
  };

  beforeAll(() => {
    Element.prototype.setPointerCapture = () => {};
    HTMLElement.prototype.getBoundingClientRect = function (this: HTMLElement) {
      return new DOMRect(0, 0, this.classList.contains('halo-activity') ? 1000 : 0, this.classList.contains('halo-activity') ? 800 : 0);
    };
  });

  it.each([
    [{ x: 40, y: 30 }, 'top-left'],
    [{ x: 480, y: 90 }, 'top-center'],
    [{ x: 2000, y: 5000 }, 'bottom-right'],
  ])('lands a throw to %o on %s', (point, expected) => {
    expect(nearestPosition(ALL_POSITIONS, point, area, size)).toBe(expected);
  });

  it('only lands on positions it is allowed', () => {
    expect(nearestPosition(['top-right', 'bottom-right'], { x: 0, y: 0 }, area, size)).toBe('top-right');
    expect(nextPosition(['bottom-left', 'top-right'], 'top-right')).toBe('bottom-left');
    expect(nextPosition(['bottom-left', 'top-right'], 'bottom-left')).toBe('top-right');
  });

  it('moves to where it is dropped, shows the spot first, and does not open', () => {
    const onPositionChange = vi.fn();
    render(<ActivityCapsule onPositionChange={onPositionChange} />);
    start('Export');
    expect(drag({ x: 60, y: 40 })).toBe('top-left');
    expect(onPositionChange).toHaveBeenCalledExactlyOnceWith('top-left');
    expect(root().dataset).toMatchObject({ x: 'left', y: 'top' });
    expect(document.querySelector('.halo-activity-spot')).toBeNull();
    expect(screen.queryByRole('list')).toBeNull();
  });

  it('stays still when it has nowhere else to go', () => {
    const onPositionChange = vi.fn();
    render(<ActivityCapsule positions={['bottom-center']} onPositionChange={onPositionChange} />);
    start('Export');
    expect(drag({ x: 60, y: 40 })).toBeUndefined();
    expect(onPositionChange).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button'));
    expect(screen.queryByRole('button', { name: 'Move' })).toBeNull();
  });

  it('stays where a controlled position says', () => {
    render(<ActivityCapsule position="top-right" />);
    start('Export');
    drag({ x: 60, y: 700 });
    expect(root().dataset).toMatchObject({ x: 'right', y: 'top' });
  });

  it('moves without a drag, from the list', () => {
    render(<ActivityCapsule />);
    start('Export');
    fireEvent.click(screen.getByRole('button'));
    fireEvent.click(screen.getByRole('button', { name: 'Move' }));
    expect(root().dataset).toMatchObject({ x: 'left', y: 'bottom' });
  });
});
