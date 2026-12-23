import { useLook } from '../look/look';
import { type ActivityRecord, activityStore, isLive } from '../store/activity-store';
import { Row } from './row';

type ListProps = { jobs: readonly ActivityRecord[]; label: string; onClose: () => void; onMove?: () => void };

export function List({ jobs, label, onClose, onMove }: ListProps) {
  const { labels } = useLook();
  return (
    <>
      <div className="halo-activity-header">
        <span className="halo-activity-heading">{label}</span>
        {onMove && (
          <button type="button" className="halo-activity-quiet" onClick={onMove}>
            {labels.move}
          </button>
        )}
        <button type="button" className="halo-activity-quiet" onClick={onClose}>
          {labels.close}
        </button>
      </div>
      <ul className="halo-activity-rows">
        {[...jobs].reverse().map((job) => (
          <Row key={job.id} job={job} />
        ))}
      </ul>
      {jobs.some((job) => !isLive(job)) && (
        <button type="button" className="halo-activity-quiet halo-activity-clear" onClick={activityStore.clearFinished}>
          {labels.clearFinished}
        </button>
      )}
    </>
  );
}
