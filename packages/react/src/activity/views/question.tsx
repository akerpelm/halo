import { cx } from '../../utils/cx';
import { useLook } from '../look/look';
import { type ActivityRecord, activityStore } from '../store/activity-store';
import { Reply } from './reply';

export function Question({ job }: { job: ActivityRecord }) {
  const { classNames } = useLook();
  const { question } = job;
  if (!question) return null;
  const standsOut = question.kind === 'choice' && question.emphasis === 'confirm';
  return (
    <>
      <p className={cx('halo-activity-title', classNames.title)}>{question.text}</p>
      {question.detail && <p className={cx('halo-activity-detail', classNames.detail)}>{question.detail}</p>}
      {question.facts.length > 0 && (
        <dl className="halo-activity-facts" tabIndex={0}>
          {question.facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>
      )}
      {question.kind === 'reply' ? (
        <Reply id={job.id} question={question} draft={job.draft ?? ''} />
      ) : (
        <div className="halo-activity-buttons">
          <button
            type="button"
            className={cx('halo-activity-button', classNames.button, standsOut && classNames.primaryButton)}
            data-primary={standsOut ? '' : undefined}
            onClick={() => activityStore.answer(job.id, true)}
          >
            {question.confirm}
          </button>
          <button type="button" className={cx('halo-activity-button', classNames.button)} onClick={() => activityStore.answer(job.id, false)}>
            {question.deny}
          </button>
        </div>
      )}
    </>
  );
}
