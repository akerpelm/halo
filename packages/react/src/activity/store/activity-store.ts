export type ActivityStatus = 'running' | 'asking' | 'failed' | 'done';

export type ActivityFact = { label: string; value: string };

type AnyQuestion = {
  text: string;
  detail?: string;
  facts: readonly ActivityFact[];
  /** Called with nothing when the job ends before anyone answers. */
  settle: (answer?: boolean | string) => void;
};

export type ChoiceQuestion = AnyQuestion & { kind: 'choice'; confirm: string; deny: string; emphasis: 'confirm' | 'none' };

export type ReplyQuestion = AnyQuestion & { kind: 'reply'; placeholder?: string; submit: string; suggestions: readonly string[] };

export type ActivityQuestion = ChoiceQuestion | ReplyQuestion;

export type ActivityButton = { label: string; onClick: () => void };

export type ActivityRecord = {
  id: number;
  /** Jobs that overlap share a batch. The capsule's edge shows the latest one. */
  batch: number;
  status: ActivityStatus;
  title: string;
  /** What the title goes back to when a failed job is retried. */
  runningTitle: string;
  detail?: string;
  /** From 0 to 1, or undefined while the amount of work is unknown. */
  progress?: number;
  /** When it last started running: at the start, after an answer, and after a retry. */
  since: number;
  /** Set while the job waits for someone, and higher for each new wait, so the oldest is dealt with first. */
  attention?: number;
  question?: ActivityQuestion;
  /** A reply being typed. Kept here so putting the question aside does not lose it. */
  draft?: string;
  retry?: ActivityButton;
  action?: ActivityButton;
  onCancel?: () => void;
  /** Runs when the job leaves the list, whoever removed it. */
  onGone?: () => void;
};

type NewActivity = Pick<ActivityRecord, 'title' | 'detail' | 'onCancel' | 'onGone'>;
type Listener = () => void;

const resumed = { status: 'running', attention: undefined, question: undefined, draft: undefined } as const;

const EMPTY: readonly ActivityRecord[] = [];

let counter = 0;
let batch = 0;
let attention = 0;
let jobs: readonly ActivityRecord[] = EMPTY;
const listeners = new Set<Listener>();

function emit(next: readonly ActivityRecord[]) {
  const previous = jobs;
  jobs = next;
  for (const listener of listeners) listener();
  for (const { id, question, onGone } of previous) {
    const job = next.find((other) => other.id === id);
    if (question && job?.question !== question) question.settle();
    if (!job) onGone?.();
  }
}

export const isLive = (job: ActivityRecord) => job.status !== 'done';

export const activityStore = {
  subscribe(listener: Listener) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getSnapshot: () => jobs,
  getServerSnapshot: () => EMPTY,
  nextAttention: () => (attention += 1),
  get: (id: number) => jobs.find((job) => job.id === id),

  add(job: NewActivity) {
    if (!jobs.some(isLive)) batch += 1;
    counter += 1;
    emit([...jobs, { ...job, id: counter, batch, status: 'running', runningTitle: job.title, since: Date.now() }]);
    return counter;
  },

  patch(id: number, patch: Partial<ActivityRecord>) {
    if (!activityStore.get(id)) return;
    const restarted = (job: ActivityRecord) => patch.status === 'running' && job.status !== 'running' && { since: Date.now() };
    emit(jobs.map((job) => (job.id === id ? { ...job, ...patch, ...restarted(job) } : job)));
  },

  answer(id: number, answer: boolean | string) {
    activityStore.get(id)?.question?.settle(answer);
    activityStore.patch(id, resumed);
  },

  withdraw(id: number, question: ActivityQuestion) {
    if (activityStore.get(id)?.question === question) activityStore.patch(id, resumed);
  },

  retry(id: number) {
    const job = activityStore.get(id);
    if (!job?.retry) return;
    activityStore.patch(id, { status: 'running', title: job.runningTitle, detail: undefined, attention: undefined, retry: undefined });
    job.retry.onClick();
  },

  cancel(id: number) {
    const job = activityStore.get(id);
    activityStore.remove(id);
    job?.onCancel?.();
  },

  remove(id: number) {
    emit(jobs.filter((job) => job.id !== id));
  },

  clearFinished() {
    emit(jobs.filter(isLive));
  },
};
