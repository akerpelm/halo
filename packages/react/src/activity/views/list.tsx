import { type ActivityRecord, activityStore, isLive } from '../store/activity-store';
import { Row } from './row';

export function List({ jobs, label, onClose }: { jobs: readonly ActivityRecord[]; label: string; onClose: () => void }) {
  return (
    <>
      <div className="halo-activity-header">
        <span className="halo-activity-heading">{label}</span>
        {jobs.some((job) => !isLive(job)) && (
          <button type="button" className="halo-activity-quiet" onClick={activityStore.clearFinished}>
            Clear finished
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
