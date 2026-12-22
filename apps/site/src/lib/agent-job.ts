import { type ActivityJob, activity } from 'halo-ui-react/activity';

export type AgentStep = { id: string; text: string };
export type AgentPlan = 'May 12' | 'May 19';

type AgentEvents = { onStep: (step: AgentStep) => void; onPlan: (plan: AgentPlan, note: string) => void; onRead: () => void; onEnd: () => void };

const PAGES = 6;

export function createAgentJob({ onStep, onPlan, onRead, onEnd }: AgentEvents) {
  let job: ActivityJob | undefined;
  let stopped = false;
  const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
  const step = (id: string, text: string) => !stopped && onStep({ id, text });

  async function run() {
    const running = activity('Searching the web', {
      detail: 'Venues in Lisbon for 12 people',
      onCancel: () => {
        step('cancelled', 'You cancelled it');
        stopped = true;
        onEnd();
      },
    });
    job = running;
    await wait(2200);
    step('search', 'Searched for venues in Lisbon for 12 people');

    running.update('Reading 6 pages');
    for (let page = 1; page <= PAGES && !stopped; page += 1) {
      running.progress(0.1 + (page / PAGES) * 0.5, `Page ${page} of ${PAGES}`);
      await wait(550);
    }
    if (stopped) return;
    step('read', 'Read 6 pages, and 1 venue fits');

    const first = await running.ask('Sala Norte is free on two days. Which one?', {
      detail: 'May 12 is €180 cheaper. May 19 includes lunch.',
      confirm: 'May 12',
      deny: 'May 19',
      emphasis: 'none',
    });
    if (stopped) return;
    const plan: AgentPlan = first ? 'May 12' : 'May 19';
    step('answer', `You picked ${plan}`);

    running.update('Checking the booking');
    running.progress(0.7);
    await wait(900);
    if (stopped) return;
    const note = await running.askText('Anything the venue should know?', {
      detail: 'It goes in the booking request.',
      placeholder: 'Two of us are vegetarian…',
      suggestions: ['We need a quiet room', 'No, that’s all'],
    });
    if (stopped || note === null) return;
    step('note', `You said “${note}”`);

    running.update('Writing the plan');
    for (let part = 1; part <= 8 && !stopped; part += 1) {
      running.progress(0.7 + part * 0.0375);
      await wait(220);
    }
    if (stopped) return;
    onPlan(plan, note === 'No, that’s all' ? '' : note);
    onEnd();
    running.done('Plan ready', { detail: `Sala Norte, ${plan}`, action: { label: 'Read the plan', onClick: onRead } });
  }

  return {
    run,
    stop() {
      stopped = true;
      job?.dismiss();
    },
  };
}
