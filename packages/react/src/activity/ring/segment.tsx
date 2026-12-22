import { useLayoutEffect, useRef, useState } from 'react';
import type { ActivityStatus } from '../store/activity-store';
import { createSegmentMotion, sectionAt } from './segment-motion';

type SegmentProps = {
  index: number;
  count: number;
  status: ActivityStatus;
  progress: number | undefined;
  gradientId: string;
  reducedMotion: boolean;
};

export function Segment({ index, count, status, progress, gradientId, reducedMotion }: SegmentProps) {
  const trackRef = useRef<SVGRectElement>(null);
  const fillRef = useRef<SVGRectElement>(null);
  const { start, length } = sectionAt(index, count);
  const shown = status === 'done' ? 1 : progress;
  const indeterminate = status === 'running' && progress === undefined;

  const [motion] = useState(() =>
    createSegmentMotion({ start, length }, count > 1 && !reducedMotion, (track, fill) => {
      trackRef.current?.style.setProperty('stroke-dasharray', track);
      fillRef.current?.style.setProperty('stroke-dasharray', fill);
    }),
  );

  useLayoutEffect(() => {
    motion.paint();
    return motion.stop;
  }, [motion]);

  useLayoutEffect(() => motion.place({ start, length }, reducedMotion), [motion, start, length, reducedMotion]);
  useLayoutEffect(() => motion.fillTo(shown, reducedMotion), [motion, shown, reducedMotion]);

  return (
    <g className="halo-activity-segment" data-status={status} data-indeterminate={indeterminate || undefined}>
      <rect ref={trackRef} className="halo-activity-track" pathLength={100} />
      <rect ref={fillRef} className="halo-activity-fill" pathLength={100} style={status === 'running' ? { stroke: `url("#${gradientId}")` } : undefined} />
    </g>
  );
}
