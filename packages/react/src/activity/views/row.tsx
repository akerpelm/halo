import { percent } from '../capsule/summary';
import { type ActivityRecord, activityStore } from '../store/activity-store';
import { Question } from './question';
import { StatusIcon } from './status-icon';

export function RowButtons({ job }: { job: ActivityRecord }) {
  const { id, status, retry, action, onCancel } = job;
  const cancellable = status === 'running' && onCancel;
  if (!retry && !action && !cancellable && status !== 'failed') return null;
  return (
    <div className="halo-activity-buttons">
      {retry && (
        <button type="button" className="halo-activity-button" data-primary="" onClick={() => activityStore.retry(id)}>
          {retry.label}
        </button>
      )}
      {status === 'failed' && (
        <button type="button" className="halo-activity-button" onClick={() => activityStore.remove(id)}>
          Dismiss
        </button>
      )}
      {action && (
        <button type="button" className="halo-activity-button" onClick={action.onClick}>
          {action.label}
        </button>
      )}
      {cancellable && (
        <button type="button" className="halo-activity-button" aria-label={`Cancel: ${job.title}`} onClick={() => activityStore.cancel(id)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export function Row({ job }: { job: ActivityRecord }) {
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
        <span className="halo-activity-title">{job.title}</span>
        {measured ? <span className="halo-activity-note">{percent(job.progress ?? 0)}</span> : <StatusIcon status={job.status} />}
      </div>
      {measured && (
        <div className="halo-activity-bar" role="progressbar" aria-label={job.title} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.floor((job.progress ?? 0) * 100)}>
          <div style={{ transform: `scaleX(${job.progress})` }} />
        </div>
      )}
      {job.detail && <p className="halo-activity-detail">{job.detail}</p>}
      <RowButtons job={job} />
    </li>
  );
}
