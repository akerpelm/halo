import type { ReactNode } from 'react';
import type { ActivitySummary } from '../capsule/summary';
import { cx } from '../../utils/cx';
import { useLook } from '../look/look';
import { StatusIcon } from './status-icon';

type ClosedProps = { summary: ActivitySummary; circle: boolean; render?: (summary: ActivitySummary) => ReactNode };

/** What the closed capsule shows. A circle keeps its words for screen readers, and shows a number or an icon. */
export function Closed({ summary, circle, render }: ClosedProps) {
  const { classNames } = useLook();
  const { status, text, note, elapsed, action, progress, running } = summary;
  if (render) return <>{render(summary)}</>;
  if (circle) {
    const figure = progress !== undefined ? Math.floor(progress * 100) : running > 1 ? running : undefined;
    return (
      <>
        {figure === undefined ? <StatusIcon status={status} /> : <span className="halo-activity-figure" aria-hidden>{figure}</span>}
        <span className="halo-sr-only">
          {text} {note}
        </span>
      </>
    );
  }
  return (
    <>
      <StatusIcon status={status} />
      <span className={cx('halo-activity-title', classNames.title)}>{text}</span> {note && <span className="halo-activity-note">{note}</span>}
      {elapsed && !action && (
        <span className="halo-activity-note" aria-hidden>
          {elapsed}
        </span>
      )}{' '}
      {action && <span className="halo-activity-cue">{action}</span>}
    </>
  );
}
