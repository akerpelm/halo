import { type ActivityRecord, activityStore, isLive } from '../store/activity-store';
import { Row } from './row';

type ListProps = { jobs: readonly ActivityRecord[]; label: string; onClose: () => void; onMove?: () => void };

export function List({ jobs, label, onClose, onMove }: ListProps) {
  return (
    <>
      <div className="halo-activity-header">
        <span className="halo-activity-heading">{label}</span>
        {jobs.some((job) => !isLive(job)) && (
          <button type="button" className="halo-activity-quiet" onClick={activityStore.clearFinished}>
            Clear finished
          </button>
        )}
        {onMove && (
          <button type="button" className="halo-activity-quiet" onClick={onMove}>
            Move
          </button>
        )}
        <button type="button" className="halo-activity-quiet" onClick={onClose}>
          Close
        </button>
      </div>
      <ul className="halo-activity-rows">
        {[...jobs].reverse().map((job) => (
          <Row key={job.id} job={job} />
        ))}
      </ul>
    </>
  );
}
