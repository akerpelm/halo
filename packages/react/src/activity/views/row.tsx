import { cx } from '../../utils/cx';
import { percent } from '../capsule/summary';
import { useLook } from '../look/look';
import { type ActivityRecord, activityStore } from '../store/activity-store';
import { Question } from './question';
import { StatusIcon } from './status-icon';
import { useElapsed } from './use-elapsed';

export function RowButtons({ job }: { job: ActivityRecord }) {
  const { labels, classNames } = useLook();
  const { id, status, retry, action, onCancel } = job;
  const cancellable = status === 'running' && onCancel;
  if (!retry && !action && !cancellable && status !== 'failed') return null;
  return (
    <div className="halo-activity-buttons">
      {retry && (
        <button type="button" className={cx('halo-activity-button', classNames.button, classNames.primaryButton)} data-primary="" onClick={() => activityStore.retry(id)}>
          {retry.label}
        </button>
      )}
      {status === 'failed' && (
        <button type="button" className={cx('halo-activity-button', classNames.button)} onClick={() => activityStore.remove(id)}>
          {labels.dismiss}
        </button>
      )}
      {action && (
        <button type="button" className={cx('halo-activity-button', classNames.button)} onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {cancellable && (
        <button type="button" className={cx('halo-activity-button', classNames.button)} aria-label={labels.cancelJob(job.title)} onClick={() => activityStore.cancel(id)}>
          {labels.cancel}
        </button>
      )}
    </div>
  );
}

export function Row({ job }: { job: ActivityRecord }) {
  const { classNames } = useLook();
  const elapsed = useElapsed(job);
  if (job.question) {
    return (
      <li className="halo-activity-row" data-status="asking">
        <Question job={job} />
      </li>
    );
  }
  const measured = job.status === 'running' && job.progress !== undefined;
  return (
    <li className="halo-activity-row" data-status={job.status}>
      <div className="halo-activity-row-head">
        <span className={cx('halo-activity-title', classNames.title)}>{job.title}</span>
        {elapsed && <span className="halo-activity-note">{elapsed}</span>}
        {measured ? <span className="halo-activity-note">{percent(job.progress ?? 0)}</span> : <StatusIcon status={job.status} />}
      </div>
      {measured && (
        <div className="halo-activity-bar" role="progressbar" aria-label={job.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((job.progress ?? 0) * 100)}>
          <div style={{ transform: `scaleX(${job.progress})` }} />
        </div>
      )}
      {job.detail && <p className={cx('halo-activity-detail', classNames.detail)}>{job.detail}</p>}
      <RowButtons job={job} />
    </li>
  );
}
