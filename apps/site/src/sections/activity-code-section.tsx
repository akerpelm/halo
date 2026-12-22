import { CodeBlock } from '../components/code-block';
import { Section } from '../components/section';

const details = [
  ['It never takes the keyboard', 'A question can open while someone is typing. Focus stays where it was.'],
  ['Alt+J goes straight to it', 'Escape or “Later” puts it aside, and the capsule keeps a Review button.'],
  ['ask() always comes back', 'If the job ends before anyone answers, your code gets false.'],
  ['Screen readers hear what matters', 'Starts, questions, failures and results are announced. Progress is not.'],
] as const;

const code = `import { ActivityCapsule, activity } from 'halo-ui-react/activity';

<ActivityCapsule />

const job = activity('Writing 3 reminders');

job.progress(0.4, '2 of 5 invoices read');

const ok = await job.ask('Send reminders?');
if (ok) await sendAll();

job.done(ok ? '3 reminders sent' : 'Not sent');`;

export function ActivityCodeSection() {
  return (
    <Section
      id="activity-code"
      title="One call, from anywhere"
      lede={
        <>
          Render <code className="text-[0.92em] whitespace-nowrap">{'<ActivityCapsule />'}</code> once. Then call <code className="text-[0.92em]">activity()</code> from an event
          handler, a store or an agent’s tool.
        </>
      }
    >
      <CodeBlock label="reminders.tsx" code={code} />
      <dl className="m-0 mt-12 grid gap-x-8 gap-y-6 sm:grid-cols-2">
        {details.map(([term, detail]) => (
          <div key={term} className="border-t border-line pt-4">
            <dt className="font-display text-title font-semibold tracking-[-0.015em]">{term}</dt>
            <dd className="m-0 mt-2 text-body leading-[1.5] text-pretty text-ink-soft">{detail}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
