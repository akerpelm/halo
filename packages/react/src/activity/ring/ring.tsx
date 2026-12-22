import { type RefObject, useId } from 'react';
import type { ActivityRecord } from '../store/activity-store';
import { Segment } from './segment';

type RingProps = { ringRef: RefObject<SVGSVGElement | null>; jobs: readonly ActivityRecord[]; reducedMotion: boolean };

/** The capsule's edge. Each job fills its own section, so one starting or ending never moves another's progress. */
export function Ring({ ringRef, jobs, reducedMotion }: RingProps) {
  const gradientId = useId();
  return (
    <svg ref={ringRef} className="halo-activity-ring" aria-hidden focusable={false}>
      <defs>
        <linearGradient id={gradientId}>
          <stop style={{ stopColor: 'var(--halo-coat-a)' }} />
          <stop offset="0.5" style={{ stopColor: 'var(--halo-coat-b)' }} />
          <stop offset="1" style={{ stopColor: 'var(--halo-coat-a)' }} />
        </linearGradient>
      </defs>
      {jobs.map((job, index) => (
        <Segment key={job.id} index={index} count={jobs.length} status={job.status} progress={job.progress} gradientId={gradientId} reducedMotion={reducedMotion} />
      ))}
    </svg>
  );
}
