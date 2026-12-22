import { type TransferEvent, measured, transferred } from '../requests/transfer';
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

type DoneMessage = string | ({ title: string } & DoneOptions);
type FailMessage = string | { title: string; detail?: string; retryLabel?: string };

export type RunOptions<T> = {
  /** A second line shown in the list. */
  detail?: string;
  /** What the finished job says. Pass a function to use the result, for example in a button that opens it. */
  done: DoneMessage | ((result: T) => DoneMessage);
  /** What a failed job says. Pass a function to explain the error. Defaults to "Something went wrong". */
  failed?: FailMessage | ((error: unknown) => FailMessage);
  /** Offers "Try again" after a failure. Turn it off for work that must not run twice. Defaults to `true`. */
  retry?: boolean;
  /** Cancels the job from your code. */
  signal?: AbortSignal;
};

/** The calls a function passed to `activity.run()` can make. Finishing and failing are done for it. */
export type RunningJob = Pick<ActivityJob, 'update' | 'progress' | 'transfer' | 'receive' | 'ask' | 'askText'>;

export type ActivityJob = {
  /** Rename the job while it runs. */
  update: (title: string, options?: { detail?: string }) => void;
  /** Report progress from 0 to 1. A job that has not reported any, or passes `undefined` or `NaN`, shows that it is working without saying how far along it is. */
  progress: (value: number | undefined, detail?: string) => void;
  /** Report bytes sent or received. Hand it straight to a client that reports them, such as axios's `onUploadProgress`. */
  transfer: (event: TransferEvent) => void;
  /** Pass a `fetch()` response through it: throws on an error status, and shows progress while the body is read if its size is known. */
  receive: (response: Response) => Response;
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

const settled = { attention: undefined, question: undefined, draft: undefined, retry: undefined, action: undefined } as const;

export function doneMessage<T>(done: RunOptions<T>['done'], result: T): [string, DoneOptions?] {
  const message = typeof done === 'function' ? done(result) : done;
  return typeof message === 'string' ? [message] : [message.title, message];
}

export function failMessage(failed: RunOptions<unknown>['failed'] = 'Something went wrong', error: unknown): [string, Omit<FailOptions, 'retry'>?] {
  const message = typeof failed === 'function' ? failed(error) : failed;
  return typeof message === 'string' ? [message] : [message.title, message];
}

const known = (value: number | undefined) => (Number.isFinite(value) ? Math.min(1, Math.max(0, value ?? 0)) : undefined);

function open(title: string, { detail, onCancel }: ActivityOptions, onGone?: () => void): ActivityJob {
  const id = activityStore.add({ title, detail, onCancel, onGone });

  const whileOpen = (patch: (job: ActivityRecord) => Partial<ActivityRecord>) => {
    const job = activityStore.get(id);
    if (job && job.status !== 'done') activityStore.patch(id, patch(job));
  };

  const resume = (job: ActivityRecord): Partial<ActivityRecord> =>
    job.status === 'failed' ? { status: 'running', title: job.runningTitle, detail: undefined, attention: undefined, retry: undefined } : {};

  const pause = (question: ActivityQuestion, signal?: AbortSignal) => {
    const job = activityStore.get(id);
    if (!job || job.status === 'done' || signal?.aborted) return question.settle();
    activityStore.patch(id, { ...resume(job), status: 'asking', attention: activityStore.nextAttention(), question, draft: undefined });
    signal?.addEventListener('abort', () => activityStore.withdraw(id, question), { once: true });
  };

  const progress = (value: number | undefined, detail?: string) =>
    whileOpen((job) => ({ ...resume(job), progress: known(value), ...(detail === undefined ? {} : { detail }) }));

  const transfer = (event: TransferEvent) => {
    const next = transferred(event);
    const shown = activityStore.get(id)?.progress;
    const samePercent = next !== undefined && shown !== undefined && Math.floor(next * 100) === Math.floor(shown * 100);
    if (next !== shown && !samePercent) progress(next);
  };

  return {
    update: (next, { detail } = {}) => whileOpen((job) => ({ ...resume(job), title: next, runningTitle: next, detail })),
    progress,
    transfer,
    receive: (response) => measured(response, transfer),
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

const start = (title: string, options: ActivityOptions = {}) => open(title, options);

function run<T>(title: string, work: (job: RunningJob, signal: AbortSignal) => Promise<T>, { detail, done, failed, retry = true, signal }: RunOptions<T>): Promise<T> {
  const result = new Promise<T>((resolve, reject) => {
    const controller = new AbortController();
    let failure: { error: unknown } | undefined;
    let over = false;

    const leave = () => {
      if (over) return;
      over = true;
      controller.abort();
      reject(failure ? failure.error : controller.signal.reason);
    };
    const job = open(title, { detail, onCancel: leave }, leave);

    const fail = (error: unknown) => {
      const [reason, rest] = failMessage(failed, error);
      job.fail(reason, { ...rest, retry: retry ? again : undefined });
    };

    const attempt = async () => {
      let value: T;
      try {
        value = await work(job, controller.signal);
      } catch (error) {
        if (over) return;
        failure = { error };
        if (!retry) {
          over = true;
          reject(error);
        }
        fail(error);
        return;
      }
      if (over) return;
      over = true;
      resolve(value);
      job.done(...doneMessage(done, value));
    };

    const again = () => {
      failure = undefined;
      job.update(title, { detail });
      job.progress(undefined);
      void attempt();
    };

    if (signal?.aborted) return job.dismiss();
    signal?.addEventListener('abort', () => !over && job.dismiss(), { once: true });
    void attempt();
  });
  result.catch(() => undefined);
  return result;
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
  /**
   * Run async work as a job. It shows as working, then finishes or fails by itself, with "Try again" and Cancel.
   * Resolves with the result, including one from a later try. Rejects when someone dismisses the failure or cancels.
   *
   * @example
   * const report = await activity.run('Exporting report', (job, signal) => fetchReport({ signal }), {
   *   done: 'Report ready',
   *   failed: 'Export stopped',
   * });
   */
  run,
  /** Remove every finished job from the list. */
  clear: activityStore.clearFinished,
});
