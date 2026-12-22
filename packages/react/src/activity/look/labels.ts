import type { ActivityPosition } from '../capsule/positions';

export type ActivityLabels = {
  answer: string;
  review: string;
  later: string;
  showAll: string;
  clearFinished: string;
  move: string;
  close: string;
  dismiss: string;
  cancel: string;
  /** Read by screen readers, so each Cancel button says what it cancels. */
  cancelJob: (title: string) => string;
  running: (count: number) => string;
  finishedOf: (finished: number, total: number) => string;
  allFinished: (count: number) => string;
  needYou: (count: number) => string;
  /** How long a job without a percentage has been going. */
  elapsed: (seconds: number) => string;
  /** Announced after the capsule moves. */
  movedTo: (position: ActivityPosition) => string;
};

function elapsed(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 1) return `${seconds}s`;
  if (minutes < 60) return `${minutes}m`;
  return `${Math.floor(minutes / 60)}h ${minutes % 60}m`;
}

export const defaultLabels: ActivityLabels = {
  answer: 'Answer',
  review: 'Review',
  later: 'Later',
  showAll: 'Show all',
  clearFinished: 'Clear finished',
  move: 'Move',
  close: 'Close',
  dismiss: 'Dismiss',
  cancel: 'Cancel',
  cancelJob: (title) => `Cancel: ${title}`,
  running: (count) => `${count} running`,
  finishedOf: (finished, total) => `${finished} of ${total} finished`,
  allFinished: (count) => `All ${count} finished`,
  needYou: (count) => `${count} need you`,
  elapsed,
  movedTo: (position) => `Moved to the ${position.replace('-', ' ')}.`,
};
