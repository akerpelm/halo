export const agentCode = `import { activity } from 'halo-ui-react/activity';

const controller = new AbortController();
const job = activity('Searching the web', {
  onCancel: () => controller.abort(),
});

for await (const step of agent.run(prompt, controller.signal)) {
  if (step.type === 'reading') {
    job.progress(step.read / step.total);
  }
  if (step.type === 'open question') {
    const reply = await job.askText(step.text);
    if (reply === null) break;
    agent.reply(reply);
  }
  if (step.type === 'choice') {
    const [first, second] = step.choices;
    const pickedFirst = await job.ask(step.text, {
      confirm: first,
      deny: second,
      emphasis: 'none',
    });
    if (controller.signal.aborted) break;
    agent.reply(pickedFirst ? first : second);
  }
}

job.done('Plan ready', {
  action: { label: 'Read the plan', onClick: open },
});`;
