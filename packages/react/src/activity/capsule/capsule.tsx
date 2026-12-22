import { type ReactNode, type RefObject, useRef } from 'react';
import type { SpringInput } from '../../spring/spring-config';
import { cx } from '../../utils/cx';
import { useReducedMotion } from '../../utils/use-media-query';
import { useLook } from '../look/look';
import { Ring } from '../ring/ring';
import type { ActivityRecord } from '../store/activity-store';
import { Attention } from '../views/attention';
import { List } from '../views/list';
import { Closed } from '../views/closed';
import { useElapsed } from '../views/use-elapsed';
import { type ActivityPosition, nextPosition } from './positions';
import { type ActivitySummary, latestBatch, summarise, visibleSegments } from './summary';
import { Spot } from './spot';
import { useCapsuleMorph } from './use-capsule-morph';
import { useCapsuleMove } from './use-capsule-move';

export type ActivityShape = 'pill' | 'circle';

type CapsuleProps = {
  jobs: readonly ActivityRecord[];
  open: boolean;
  waiting: ActivityRecord | undefined;
  onOpenChange: (open: boolean) => void;
  onSetAside: () => void;
  onResume: () => void;
  areaRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  spring: SpringInput;
  position: ActivityPosition;
  positions: readonly ActivityPosition[];
  onPositionChange: (position: ActivityPosition) => void;
  label: string;
  shape: ActivityShape;
  renderClosed?: (summary: ActivitySummary) => ReactNode;
};

export function Capsule({
  jobs,
  open,
  waiting,
  onOpenChange,
  onSetAside,
  onResume,
  areaRef,
  panelRef,
  spring,
  position,
  positions,
  onPositionChange,
  label,
  shape,
  renderClosed,
}: CapsuleProps) {
  const capsuleRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  const { labels, classNames } = useLook();
  useCapsuleMorph({ capsuleRef, glassRef, contentRef, ringRef }, spring, reducedMotion, position);
  const { movable, target, moveTo, handlers } = useCapsuleMove({ areaRef, capsuleRef, position, positions, onPositionChange, spring, reducedMotion });

  const batch = latestBatch(jobs);
  const elapsed = useElapsed(batch.length === 1 ? batch[0] : undefined);
  const summary = { ...summarise(jobs, labels), elapsed };
  const closed = shape === 'circle' && !summary.action ? 'circle' : 'pill';
  const view = open ? 'list' : waiting ? 'attention' : closed;
  const isClosed = view === closed;

  return (
    <>
      {target && positions.map((spot) => <Spot key={spot} position={spot} size={spot === target.position ? target.size : undefined} />)}
      <div
        ref={capsuleRef}
        className="halo-activity-capsule"
        data-view={view}
        data-movable={movable || undefined}
        data-dragging={target ? '' : undefined}
        {...handlers}
      >
        <div ref={glassRef} className={cx('halo-activity-glass halo-surface', classNames.capsule)} />
        <Ring ringRef={ringRef} jobs={visibleSegments(batch)} reducedMotion={reducedMotion} />
        <div ref={contentRef} className="halo-activity-content">
          {isClosed && (
            <button
              ref={(node) => {
                panelRef.current = node;
              }}
              type="button"
              className={cx('halo-activity-pill', classNames.closed)}
              aria-expanded={false}
              onClick={summary.action ? onResume : () => onOpenChange(true)}
            >
              <Closed summary={summary} circle={view === 'circle'} render={renderClosed} />
            </button>
          )}
          {!isClosed && (
            <div
              ref={(node) => {
                panelRef.current = node;
              }}
              key={waiting && !open ? waiting.attention : view}
              tabIndex={-1}
              role="group"
              aria-label={open || !waiting ? label : (waiting.question?.text ?? waiting.title)}
              className={cx('halo-activity-panel', classNames.card)}
            >
              {open && <List jobs={jobs} label={label} onClose={() => onOpenChange(false)} onMove={movable ? () => moveTo(nextPosition(positions, position)) : undefined} />}
              {!open && waiting && <Attention job={waiting} onShowAll={jobs.length > 1 ? () => onOpenChange(true) : undefined} onLater={onSetAside} />}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
