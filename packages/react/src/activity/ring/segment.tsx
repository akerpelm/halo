import { useLayoutEffect, useRef, useState } from 'react';
import type { ActivityStatus } from '../store/activity-store';
import { createSegmentMotion, isSplit, sectionAt } from './segment-motion';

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
      fillRef.current?.style.setProperty('stroke-linecap', isSplit(fill) ? 'square' : 'butt');
    }),
  );

  useLayoutEffect(() => {
    motion.paint();
    return motion.stop;
  }, [motion]);

  useLayoutEffect(() => motion.place({ start, length }, reducedMotion), [motion, start, length, reducedMotion]);
  useLayoutEffect(() => {
    if (indeterminate && !reducedMotion) motion.travel();
    else motion.fillTo(shown, reducedMotion);
  }, [motion, indeterminate, shown, reducedMotion]);

  return (
    <g className="halo-activity-segment" data-status={status} data-indeterminate={indeterminate || undefined}>
      <rect ref={trackRef} className="halo-activity-track" pathLength={100} />
      <rect ref={fillRef} className="halo-activity-fill" pathLength={100} style={status === 'running' ? { stroke: `url("#${gradientId}")` } : undefined} />
    </g>
  );
}
