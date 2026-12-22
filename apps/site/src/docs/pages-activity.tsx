import { CodeBlock } from '../components/code-block';
import { DemoActivity } from '../components/demo-activity';
import { sizes } from '../lib/package-facts';
import { activityFunctions, activityProps } from './api';
import type { DocPage } from './pages';
import { Plaque } from './plaque';
import { PropTable } from './prop-table';
import { C, H2, List, P } from './prose';

export const activityPage: DocPage = {
  slug: 'activity',
  title: 'Activity',
  lede: 'One small capsule for work that is still running. It fills as jobs progress, and opens when one needs an answer or a retry.',
  sections: [
    { id: 'start', title: 'Start a job' },
    { id: 'calls', title: 'What a job can do' },
    { id: 'ask', title: 'Ask a question' },
    { id: 'fail', title: 'Offer a retry' },
    { id: 'place', title: 'Choose where it goes' },
    { id: 'props', title: 'Capsule props' },
    { id: 'access', title: 'Keyboard and screen readers' },
  ],
  body: () => (
    <>
      <H2 id="start">Start a job</H2>
      <P>
        Render <C>{'<ActivityCapsule />'}</C> once near the root, then call <C>activity()</C> from anywhere, including outside React. Nothing shows until a job starts.
      </P>
      <CodeBlock
        label="export.ts"
        code={`import { ActivityCapsule, activity } from 'halo-ui-react/activity';

<ActivityCapsule />

const job = activity('Exporting Q4 report');
job.progress(0.4, '412 of 1,030 rows');
job.done('Q4 report ready', {
  action: { label: 'Download', onClick: download },
});`}
      />
      <div className="my-6">
        <DemoActivity />
      </div>
      <P>Activity is {sizes.activity} kB min+gzip with the springs. Use a toast for news that needs no answer, and activity for work people may wait for.</P>
      <H2 id="calls">What a job can do</H2>
      <PropTable rows={activityFunctions} caption="activity functions" nameLabel="Function" />
      <H2 id="ask">Ask a question</H2>
      <P>
        <C>ask()</C> opens the capsule and waits. It always settles: if the job ends before anyone answers, you get <C>false</C>.
      </P>
      <CodeBlock
        label="reminders.ts"
        code={`const ok = await job.ask('Send reminders to 3 clients?', {
  detail: 'They owe $4,135 between them.',
  confirm: 'Send reminders',
  deny: 'Don’t send',
});
if (ok) await sendAll();`}
      />
      <H2 id="fail">Offer a retry</H2>
      <P>Say what stopped, and name the button after what it does.</P>
      <CodeBlock
        label="import.ts"
        code={`job.fail('Import stopped at row 214', {
  detail: 'That row has no email address.',
  retryLabel: 'Skip row 214',
  retry: () => importFrom(215),
});`}
      />
      <H2 id="place">Choose where it goes</H2>
      <P>
        People can drag or flick the capsule to six places, and an outline shows where it will land. <C>positions</C> limits the choice, and <C>contained</C> keeps it inside one
        part of your page. To remember where someone put it, control the position:
      </P>
      <CodeBlock
        label="app.tsx"
        code={`const [position, setPosition] = useState<ActivityPosition>('bottom-right');

<ActivityCapsule
  position={position}
  onPositionChange={setPosition}
  positions={['bottom-left', 'bottom-right']}
/>`}
      />
      <H2 id="props">Capsule props</H2>
      <Plaque id="activity-props" title="ActivityCapsule" count={activityProps.length}>
        <PropTable rows={activityProps} caption="ActivityCapsule props" />
      </Plaque>
      <H2 id="access">Keyboard and screen readers</H2>
      <List
        items={[
          'Alt+J moves focus to the capsule. Escape closes it, or puts a question aside.',
          'Opening by itself never moves focus, so it does not interrupt typing.',
          'Dragging is never the only way to move it: open the list and press Move.',
          'Starts, questions and results are announced politely, and failures at once. Progress is not announced.',
          'With reduced motion, it changes size and place without animating.',
        ]}
      />
    </>
  ),
};
