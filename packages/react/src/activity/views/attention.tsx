import { cx } from '../../utils/cx';
import { useLook } from '../look/look';
import type { ActivityRecord } from '../store/activity-store';
import { Question } from './question';
import { RowButtons } from './row';
import { StatusIcon } from './status-icon';

type AttentionProps = { job: ActivityRecord; onShowAll?: () => void; onLater: () => void };

/** One job that cannot go on alone: what happened, and the buttons that settle it. */
export function Attention({ job, onShowAll, onLater }: AttentionProps) {
  const { labels, classNames } = useLook();
  return (
    <>
      <div className="halo-activity-header">
        <span className="halo-activity-source">
          <StatusIcon status={job.status} />
          <span>{job.runningTitle}</span>
        </span>
        {onShowAll && (
          <button type="button" className="halo-activity-quiet" onClick={onShowAll}>
            {labels.showAll}
          </button>
        )}
        <button type="button" className="halo-activity-quiet" onClick={onLater}>
          {labels.later}
        </button>
      </div>
      {job.question ? (
        <Question job={job} />
      ) : (
        <>
          <p className={cx('halo-activity-title', classNames.title)}>{job.title}</p>
          {job.detail && <p className={cx('halo-activity-detail', classNames.detail)}>{job.detail}</p>}
          <RowButtons job={job} />
        </>
      )}
    </>
  );
}
