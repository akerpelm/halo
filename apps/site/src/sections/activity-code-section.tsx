import { CodeBlock } from '../components/code-block';
import { Link } from '../components/link';
import { Section } from '../components/section';

const details = [
  ['It leaves focus alone', 'A question can open while someone is typing.'],
  ['A retry still returns the result', 'If the second try works, your await gets the report.'],
  ['Screen readers hear what matters', 'Starts, questions, failures and results. Progress stays silent.'],
] as const;

const code = `import { ActivityCapsule, activity } from 'halo-ui-react/activity';

<ActivityCapsule />

const report = await activity.run(
  'Exporting Q4 report',
  (job, signal) => fetchReport({ signal }),
  { done: 'Q4 report ready', failed: 'Export stopped' },
);`;

export function ActivityCodeSection() {
  return (
    <Section
      id="activity-code"
      title="One call, from anywhere"
      lede={
        <>
          <p className="m-0">
            Render the capsule once, then wrap any request in <code className="text-[0.92em] whitespace-nowrap">activity.run()</code>. Cancel and “Try again” are built in.
          </p>
          <Link href="/docs/requests" className="mt-4 inline-block text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Connect fetch, axios or TanStack Query
          </Link>
        </>
      }
    >
      <CodeBlock label="export.tsx" code={code} />
      <dl className="m-0 mt-12 grid gap-x-8 gap-y-6 md:grid-cols-3">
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
