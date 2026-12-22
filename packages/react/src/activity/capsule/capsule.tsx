import { type RefObject, useRef } from 'react';
import type { SpringInput } from '../../spring/spring-config';
import { useReducedMotion } from '../../utils/use-media-query';
import { Ring } from '../ring/ring';
import type { ActivityRecord } from '../store/activity-store';
import { Attention } from '../views/attention';
import { List } from '../views/list';
import { StatusIcon } from '../views/status-icon';
import { latestBatch, summarise, visibleSegments } from './summary';
import { useCapsuleMorph } from './use-capsule-morph';

type CapsuleProps = {
  jobs: readonly ActivityRecord[];
  open: boolean;
  waiting: ActivityRecord | undefined;
  onOpenChange: (open: boolean) => void;
  onSetAside: () => void;
  onResume: () => void;
  panelRef: RefObject<HTMLElement | null>;
  spring: SpringInput;
  anchor: 'top' | 'bottom';
  label: string;
};

export function Capsule({ jobs, open, waiting, onOpenChange, onSetAside, onResume, panelRef, spring, anchor, label }: CapsuleProps) {
  const capsuleRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  useCapsuleMorph({ capsuleRef, glassRef, contentRef, ringRef }, spring, reducedMotion, anchor);

  const batch = latestBatch(jobs);
  const { status, text, note, action } = summarise(jobs);
  const view = open ? 'list' : waiting ? 'attention' : 'pill';

  return (
    <div ref={capsuleRef} className="halo-activity-capsule" data-view={view}>
      <div ref={glassRef} className="halo-activity-glass halo-surface" />
      <Ring ringRef={ringRef} jobs={visibleSegments(batch)} reducedMotion={reducedMotion} />
      <div ref={contentRef} className="halo-activity-content">
        {view === 'pill' && (
          <button
            ref={(node) => {
              panelRef.current = node;
            }}
            type="button"
            className="halo-activity-pill"
            aria-expanded={false}
            onClick={action ? onResume : () => onOpenChange(true)}
          >
            <StatusIcon status={status} />
            <span className="halo-activity-title">{text}</span>
            {' '}
            {note && <span className="halo-activity-note">{note}</span>}
            {' '}
            {action && <span className="halo-activity-cue">{action}</span>}
          </button>
        )}
        {view !== 'pill' && (
          <div
            ref={(node) => {
              panelRef.current = node;
            }}
            key={waiting && !open ? waiting.attention : view}
            tabIndex={-1}
            role="group"
            aria-label={open || !waiting ? label : (waiting.question?.text ?? waiting.title)}
            className="halo-activity-panel"
          >
            {open && <List jobs={jobs} label={label} onClose={() => onOpenChange(false)} />}
            {!open && waiting && <Attention job={waiting} onShowAll={jobs.length > 1 ? () => onOpenChange(true) : undefined} onLater={onSetAside} />}
          </div>
        )}
      </div>
    </div>
  );
}
