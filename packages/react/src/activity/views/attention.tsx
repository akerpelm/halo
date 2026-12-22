import type { ActivityRecord } from '../store/activity-store';
import { Question } from './question';
import { RowButtons } from './row';
import { StatusIcon } from './status-icon';

type AttentionProps = { job: ActivityRecord; onShowAll?: () => void; onLater: () => void };

/** One job that cannot go on alone: what happened, and the buttons that settle it. */
export function Attention({ job, onShowAll, onLater }: AttentionProps) {
  return (
    <>
      <div className="halo-activity-header">
        <span className="halo-activity-source">
          <StatusIcon status={job.status} />
          <span>{job.runningTitle}</span>
        </span>
        {onShowAll && (
          <button type="button" className="halo-activity-quiet" onClick={onShowAll}>
            Show all
          </button>
        )}
        <button type="button" className="halo-activity-quiet" onClick={onLater}>
          Later
        </button>
      </div>
      {job.question ? (
        <Question job={job} />
      ) : (
        <>
          <p className="halo-activity-title">{job.title}</p>
          {job.detail && <p className="halo-activity-detail">{job.detail}</p>}
          <RowButtons job={job} />
        </>
      )}
    </>
  );
}
