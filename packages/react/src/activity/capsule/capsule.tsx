import { type RefObject, useRef } from 'react';
import type { SpringInput } from '../../spring/spring-config';
import { useReducedMotion } from '../../utils/use-media-query';
import { Ring } from '../ring/ring';
import type { ActivityRecord } from '../store/activity-store';
import { List } from '../views/list';
import { Question } from '../views/question';
import { StatusIcon } from '../views/status-icon';
import { latestBatch, summarise, visibleSegments } from './summary';
import { useCapsuleMorph } from './use-capsule-morph';

type CapsuleProps = {
  jobs: readonly ActivityRecord[];
  open: boolean;
  asking: ActivityRecord | undefined;
  onOpenChange: (open: boolean) => void;
  panelRef: RefObject<HTMLElement | null>;
  spring: SpringInput;
  anchor: 'top' | 'bottom';
  label: string;
};

export function Capsule({ jobs, open, asking, onOpenChange, panelRef, spring, anchor, label }: CapsuleProps) {
  const capsuleRef = useRef<HTMLDivElement>(null);
  const glassRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<SVGSVGElement>(null);
  const reducedMotion = useReducedMotion();
  useCapsuleMorph({ capsuleRef, glassRef, contentRef, ringRef }, spring, reducedMotion, anchor);

  const batch = latestBatch(jobs);
  const { status, text, note, detail } = summarise(batch);
  const view = open ? 'list' : asking ? 'question' : 'pill';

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
            data-detailed={detail ? '' : undefined}
            aria-expanded={false}
            onClick={() => onOpenChange(true)}
          >
            <StatusIcon status={status} />
            <span className="halo-activity-summary">
              <span className="halo-activity-title">{text}</span>
              {note && <span className="halo-activity-note">{note}</span>}
              {detail && <span className="halo-activity-detail">{detail}</span>}
            </span>
          </button>
        )}
        {view !== 'pill' && (
          <div
            ref={(node) => {
              panelRef.current = node;
            }}
            key={view}
            tabIndex={-1}
            role="group"
            aria-label={view === 'question' ? asking?.question?.text : label}
            className="halo-activity-panel"
          >
            {open ? <List jobs={jobs} label={label} onClose={() => onOpenChange(false)} /> : asking && <Question job={asking} source />}
          </div>
        )}
      </div>
    </div>
  );
}
