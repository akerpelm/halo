import type { ActivityRecord, ActivityStatus } from '../store/activity-store';

export const MAX_SEGMENTS = 5;

const URGENCY: Record<ActivityStatus, number> = { asking: 0, failed: 1, running: 2, done: 3 };

export type Summary = { status: ActivityStatus; text: string; note?: string; action?: string };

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

/** The job that has waited longest for someone, leaving out waits up to `setAside`. */
export function nextInLine(jobs: readonly ActivityRecord[], setAside = 0) {
  const waiting = jobs.filter((job) => (job.attention ?? 0) > setAside);
  return waiting.sort((a, b) => (a.attention ?? 0) - (b.attention ?? 0))[0];
}

export function summarise(jobs: readonly ActivityRecord[]): Summary {
  const waiting = nextInLine(jobs);
  if (waiting) {
    const count = jobs.filter((job) => job.attention).length;
    if (count > 1) return { status: waiting.status, text: `${count} need you`, action: 'Review' };
    if (waiting.question) return { status: 'asking', text: waiting.question.text, action: 'Answer' };
    return { status: 'failed', text: waiting.title, action: 'Review' };
  }

  const batch = latestBatch(jobs);
  const [only] = batch;
  if (only && batch.length === 1) {
    const note = only.status === 'running' && only.progress !== undefined ? percent(only.progress) : undefined;
    return { status: only.status, text: only.title, note };
  }

  const running = batch.filter((job) => job.status === 'running').length;
  if (running === 0) return { status: 'done', text: `All ${batch.length} finished` };
  return { status: 'running', text: `${running} running`, note: `${batch.length - running} of ${batch.length} finished` };
}
