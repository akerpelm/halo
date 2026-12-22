import { type ActivityButton, type ActivityFact, type ActivityQuestion, type ActivityRecord, activityStore } from './activity-store';

export type ActivityOptions = {
  /** A second line shown in the list. */
  detail?: string;
  /** Adds a Cancel button. The job leaves the list, then this runs. */
  onCancel?: () => void;
};

type QuestionOptions = {
  detail?: string;
  /** What exactly is being decided, as labelled rows, such as a recipient and an amount. */
  facts?: readonly ActivityFact[];
  /** Takes the question back when it no longer needs an answer. The job goes back to running. */
  signal?: AbortSignal;
};

export type AskOptions = QuestionOptions & {
  /** Button that resolves `true`. Name the action, such as "Send reminders". Defaults to "Yes". */
  confirm?: string;
  /** Button that resolves `false`. Defaults to "No". */
  deny?: string;
  /** Which button stands out. Use `none` when neither answer is the expected one. Defaults to `confirm`. */
  emphasis?: 'confirm' | 'none';
};

export type AskTextOptions = QuestionOptions & {
  /** An example of a useful reply, shown while the field is empty. */
  placeholder?: string;
  /** Replies that can be sent with one press. */
  suggestions?: readonly string[];
  /** Button that sends the reply. Defaults to "Send". */
  submit?: string;
};

export type FailOptions = {
  detail?: string;
  /** Adds a retry button. The job goes back to running, then this runs. */
  retry?: () => void;
  /** Defaults to "Try again". */
  retryLabel?: string;
};

export type DoneOptions = {
  detail?: string;
  /** A button on the finished job, such as one that opens the result. */
  action?: ActivityButton;
};

export type ActivityJob = {
  /** Rename the job while it runs. */
  update: (title: string, options?: { detail?: string }) => void;
  /** Report progress from 0 to 1. Leave it out for jobs whose length is unknown. */
  progress: (value: number, detail?: string) => void;
  /** Pause and ask. Resolves `true` or `false`, and `false` if the question is taken back, or the job ends, before anyone answers. */
  ask: (question: string, options?: AskOptions) => Promise<boolean>;
  /** Pause and ask for a typed reply. Resolves the text, or `null` if the question is taken back, or the job ends, before anyone answers. */
  askText: (question: string, options?: AskTextOptions) => Promise<string | null>;
  fail: (title: string, options?: FailOptions) => void;
  /** Finish. The result stays until someone clears it. */
  done: (title: string, options?: DoneOptions) => void;
  /** Remove the job without a result. */
  dismiss: () => void;
};

const settled = { attention: undefined, question: undefined, draft: undefined, retry: undefined, action: undefined, onCancel: undefined } as const;

function start(title: string, options: ActivityOptions = {}): ActivityJob {
  const { onCancel } = options;
  const id = activityStore.add({ title, detail: options.detail, onCancel });

  const whileOpen = (patch: (job: ActivityRecord) => Partial<ActivityRecord>) => {
    const job = activityStore.get(id);
    if (job && job.status !== 'done') activityStore.patch(id, patch(job));
  };

  const resume = (job: ActivityRecord): Partial<ActivityRecord> =>
    job.status === 'failed' ? { status: 'running', title: job.runningTitle, detail: undefined, attention: undefined, retry: undefined, onCancel } : {};

  const pause = (question: ActivityQuestion, signal?: AbortSignal) => {
    const job = activityStore.get(id);
    if (!job || job.status === 'done' || signal?.aborted) return question.settle();
    activityStore.patch(id, { ...resume(job), status: 'asking', attention: activityStore.nextAttention(), question, draft: undefined });
    signal?.addEventListener('abort', () => activityStore.withdraw(id, question), { once: true });
  };

  return {
    update: (next, { detail } = {}) => whileOpen((job) => ({ ...resume(job), title: next, runningTitle: next, detail })),
    progress: (value, detail) =>
      whileOpen((job) => ({ ...resume(job), progress: Math.min(1, Math.max(0, value || 0)), ...(detail === undefined ? {} : { detail }) })),
    ask: (text, { detail, facts = [], signal, confirm = 'Yes', deny = 'No', emphasis = 'confirm' } = {}) =>
      new Promise((resolve) => pause({ kind: 'choice', text, detail, facts, confirm, deny, emphasis, settle: (answer) => resolve(answer === true) }, signal)),
    askText: (text, { detail, facts = [], signal, placeholder, suggestions = [], submit = 'Send' } = {}) =>
      new Promise((resolve) =>
        pause({ kind: 'reply', text, detail, facts, placeholder, suggestions, submit, settle: (answer) => resolve(typeof answer === 'string' ? answer : null) }, signal),
      ),
    fail: (next, { detail, retry, retryLabel = 'Try again' } = {}) =>
      whileOpen(() => ({ ...settled, status: 'failed', attention: activityStore.nextAttention(), title: next, detail, retry: retry && { label: retryLabel, onClick: retry } })),
    done: (next, { detail, action } = {}) => whileOpen(() => ({ ...settled, status: 'done', title: next, detail, action })),
    dismiss: () => activityStore.remove(id),
  };
}

/**
 * Show a job that is still running. Works anywhere: inside React, in event handlers, in plain modules.
 *
 * @example
 * const job = activity('Writing 3 reminders');
 * job.progress(0.4);
 * const ok = await job.ask('Send reminders to 3 clients?', { confirm: 'Send reminders', deny: 'Don’t send' });
 * job.done(ok ? '3 reminders sent' : 'Reminders not sent');
 */
export const activity = Object.assign(start, {
  /** Remove every finished job from the list. */
  clear: activityStore.clearFinished,
});
