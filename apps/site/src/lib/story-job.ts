import { type ActivityJob, activity } from 'halo-ui-react/activity';

export type Moment = 'start' | 'step' | 'ask' | 'fail' | 'done';
export type Answer = 'waiting' | 'true' | 'false';

const READING = 'Reading 3 invoices';
const WRITING = 'Writing 3 reminders';

export function createStoryJob(onAnswer: (answer: Answer) => void) {
  let job: ActivityJob | undefined;
  let moment: Moment | undefined;
  let visit = 0;
  let timer = 0;

  const begin = (title: string) => {
    job?.dismiss();
    job = activity(title);
  };

  const finishSoon = (current: number, result: string) => {
    timer = window.setTimeout(() => current === visit && job?.done(result), 1400);
  };

  const enter: Record<Moment, () => void> = {
    start: () => begin(READING),
    step() {
      if (moment === 'start') job?.update(WRITING);
      else begin(WRITING);
    },
    ask() {
      if (moment !== 'step') begin(WRITING);
      const current = visit;
      onAnswer('waiting');
      void job?.ask('Send reminders to 3 clients?', { detail: 'They owe $4,135 between them.', confirm: 'Send reminders', deny: 'Don’t send' }).then((ok) => {
        if (current !== visit) return;
        onAnswer(ok ? 'true' : 'false');
        if (ok) job?.update('Sending 3 reminders');
        else job?.done('Reminders not sent');
      });
    },
    fail() {
      if (moment !== 'ask' || !job) begin(WRITING);
      const current = visit;
      job?.fail('1 of 3 emails bounced', {
        detail: 'Okafor Design has a new address.',
        retryLabel: 'Use the new address',
        retry: () => finishSoon(current, '3 reminders sent'),
      });
    },
    done() {
      if (moment !== 'fail') begin(WRITING);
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
    end() {
      visit += 1;
      window.clearTimeout(timer);
      job?.dismiss();
      job = undefined;
      moment = undefined;
    },
  };
}
