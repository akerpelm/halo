export type ActivityStatus = 'running' | 'asking' | 'failed' | 'done';

export type ActivityQuestion = {
  text: string;
  detail?: string;
  confirm: string;
  deny: string;
  resolve: (answer: boolean) => void;
};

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
  /** Set while the job waits for someone, and higher for each new wait, so the oldest is dealt with first. */
  attention?: number;
  question?: ActivityQuestion;
  retry?: ActivityButton;
  action?: ActivityButton;
  onCancel?: () => void;
};

type NewActivity = Pick<ActivityRecord, 'title' | 'detail' | 'onCancel'>;
type Listener = () => void;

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
  for (const { id, question } of previous) {
    if (question && next.find((job) => job.id === id)?.question !== question) question.resolve(false);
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
    emit([...jobs, { ...job, id: counter, batch, status: 'running', runningTitle: job.title }]);
    return counter;
  },

  patch(id: number, patch: Partial<ActivityRecord>) {
    if (!activityStore.get(id)) return;
    emit(jobs.map((job) => (job.id === id ? { ...job, ...patch } : job)));
  },

  answer(id: number, answer: boolean) {
    activityStore.get(id)?.question?.resolve(answer);
    activityStore.patch(id, { status: 'running', attention: undefined, question: undefined });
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
