import type { KeyboardEvent } from 'react';
import { cx } from '../../utils/cx';
import { useLook } from '../look/look';
import { type ReplyQuestion, activityStore } from '../store/activity-store';

type ReplyProps = { id: number; question: ReplyQuestion; draft: string };

/** A field for a typed answer. Enter sends it and Shift+Enter adds a line, except while an input method is composing. */
export function Reply({ id, question, draft }: ReplyProps) {
  const { classNames } = useLook();
  const text = draft.trim();
  const send = () => {
    if (text) activityStore.answer(id, text);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <>
      {question.suggestions.length > 0 && (
        <div className="halo-activity-buttons">
          {question.suggestions.map((suggestion) => (
            <button key={suggestion} type="button" className={cx('halo-activity-button', classNames.button)} onClick={() => activityStore.answer(id, suggestion)}>
              {suggestion}
            </button>
          ))}
        </div>
      )}
      <form
        className="halo-activity-reply"
        onSubmit={(event) => {
          event.preventDefault();
          send();
        }}
      >
        <textarea
          rows={1}
          className={cx('halo-activity-input', classNames.input)}
          aria-label={question.text}
          placeholder={question.placeholder}
          value={draft}
          onChange={(event) => activityStore.patch(id, { draft: event.target.value })}
          onKeyDown={onKeyDown}
        />
        <button type="submit" className={cx('halo-activity-button', classNames.button, classNames.primaryButton)} data-primary="" disabled={!text}>
          {question.submit}
        </button>
      </form>
    </>
  );
}
