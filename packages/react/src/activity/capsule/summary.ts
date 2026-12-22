import type { ActivityRecord, ActivityStatus } from '../store/activity-store';

export const MAX_SEGMENTS = 5;

const URGENCY: Record<ActivityStatus, number> = { asking: 0, failed: 1, running: 2, done: 3 };

export type Summary = { status: ActivityStatus; text: string; note?: string; detail?: string };

export const percent = (progress: number) => `${Math.floor(progress * 100)}%`;

export function latestBatch(jobs: readonly ActivityRecord[]) {
  const latest = jobs.at(-1)?.batch;
  return jobs.filter((job) => job.batch === latest);
}

/** The jobs that get a section of the edge: all of them up to the limit, then the ones that most need to be seen, in the order they began. */
export function visibleSegments(batch: readonly ActivityRecord[]) {
  if (batch.length <= MAX_SEGMENTS) return batch;
  const kept = new Set([...batch].sort((a, b) => URGENCY[a.status] - URGENCY[b.status]).slice(0, MAX_SEGMENTS));
  return batch.filter((job) => kept.has(job));
}

export function summarise(batch: readonly ActivityRecord[]): Summary {
  const titles = (status: ActivityStatus) => batch.filter((job) => job.status === status).map((job) => job.title);
  const running = titles('running').length;
  const alsoRunning = running > 0 ? `${running} running` : undefined;

  const asking = batch.find((job) => job.question);
  if (asking?.question) return { status: 'asking', text: asking.question.text, note: alsoRunning, detail: asking.title };

  const failed = batch.find((job) => job.status === 'failed');
  if (failed) return { status: 'failed', text: failed.title, note: alsoRunning, detail: failed.detail };

  const [only] = batch;
  if (only && batch.length === 1) {
    const note = only.status === 'running' && only.progress !== undefined ? percent(only.progress) : undefined;
    return { status: only.status, text: only.title, note, detail: only.detail };
  }

  if (running === 0) return { status: 'done', text: `All ${batch.length} finished`, detail: titles('done').join(', ') };
  return { status: 'running', text: `${running} running`, note: `${batch.length - running} of ${batch.length} finished`, detail: titles('running').join(', ') };
}
