import { useLook } from '../look/look';
import type { ActivityStatus } from '../store/activity-store';

const MARKS: Record<Exclude<ActivityStatus, 'running'>, string> = {
  asking: 'M7.1 7.4a3 3 0 1 1 4.2 2.8c-.9.4-1.3.9-1.3 1.8M10 14.6v.1',
  failed: 'M10 5v6M10 14.6v.1',
  done: 'm5 10.4 3.4 3.4L15 6.6',
};

export function StatusIcon({ status }: { status: ActivityStatus }) {
  const custom = useLook().icons[status];
  if (custom !== undefined) return <span className="halo-activity-icon" data-status={status} aria-hidden>{custom}</span>;
  const running = status === 'running';
  return (
    <svg
      className={running ? 'halo-activity-icon halo-spinner' : 'halo-activity-icon'}
      data-status={status}
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      focusable={false}
    >
      <path d={running ? 'M17 10a7 7 0 0 0-7-7' : MARKS[status]} />
    </svg>
  );
}
