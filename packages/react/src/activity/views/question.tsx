import { type ActivityRecord, activityStore } from '../store/activity-store';
import { StatusIcon } from './status-icon';

export function Question({ job, source = false }: { job: ActivityRecord; source?: boolean }) {
  const { question } = job;
  if (!question) return null;
  return (
    <>
      {source && (
        <p className="halo-activity-source">
          <StatusIcon status="asking" />
          {job.title}
        </p>
      )}
      <p className="halo-activity-title">{question.text}</p>
      {question.detail && <p className="halo-activity-detail">{question.detail}</p>}
      <div className="halo-activity-buttons">
        <button type="button" className="halo-activity-button" data-primary="" onClick={() => activityStore.answer(job.id, true)}>
          {question.confirm}
        </button>
        <button type="button" className="halo-activity-button" onClick={() => activityStore.answer(job.id, false)}>
          {question.deny}
        </button>
      </div>
    </>
  );
}
