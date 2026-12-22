import { type ActivityJob, activity } from 'halo-ui-react/activity';

export type Moment = 'running' | 'ask' | 'fail' | 'done';
export type Answer = 'waiting' | 'true' | 'false';

export const FIRST_PROGRESS = 0.36;

const TITLE = 'Writing 3 reminders';

export function createStoryJob(onAnswer: (answer: Answer) => void, onProgress: (progress: number) => void) {
  let job: ActivityJob | undefined;
  let moment: Moment | undefined;
  let progress = 0;
  let visit = 0;
  let timer = 0;

  const report = (value: number) => {
    progress = Math.max(progress, value);
    job?.progress(progress);
    onProgress(progress);
  };

  const begin = (from: number) => {
    job?.dismiss();
    job = activity(TITLE);
    progress = 0;
    report(from);
  };

  const finishSoon = (current: number, result?: string) => {
    timer = window.setTimeout(() => {
      if (current !== visit) return;
      report(0.95);
      if (result) timer = window.setTimeout(() => job?.done(result), 900);
    }, 500);
  };

  const enter: Record<Moment, () => void> = {
    running: () => begin(FIRST_PROGRESS),
    ask() {
      if (moment !== 'running') begin(0.62);
      report(0.62);
      const current = visit;
      onAnswer('waiting');
      void job?.ask('Send reminders to 3 clients?', { detail: 'They owe $4,135 between them.', confirm: 'Send reminders', deny: 'Don’t send' }).then((ok) => {
        if (current !== visit) return;
        onAnswer(ok ? 'true' : 'false');
        if (ok) finishSoon(current);
        else job?.done('Reminders not sent');
      });
    },
    fail() {
      if (moment !== 'ask' || !job) begin(0.72);
      const current = visit;
      job?.fail('1 of 3 emails bounced', {
        detail: 'Okafor Design has a new address.',
        retryLabel: 'Use the new address',
        retry: () => finishSoon(current, '3 reminders sent'),
      });
    },
    done() {
      if (moment !== 'fail') begin(0.95);
      job?.done('3 reminders sent');
    },
  };

  return {
    show(next: Moment) {
      if (next === moment) return;
      visit += 1;
      window.clearTimeout(timer);
      enter[next]();
      moment = next;
    },
    report(value: number) {
      if (moment === 'running') report(value);
    },
    end() {
      visit += 1;
      window.clearTimeout(timer);
      job?.dismiss();
      job = undefined;
      moment = undefined;
    },
  };
}
