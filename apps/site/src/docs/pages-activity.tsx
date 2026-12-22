import { CodeBlock } from '../components/code-block';
import { DemoActivity } from '../components/demo-activity';
import { DemoAgent } from '../components/demo-agent';
import { DemoPosition } from '../components/demo-position';
import { agentCode } from '../lib/agent-code';
import { defaultLook } from '../lib/activity-look';
import { LookStage } from '../components/look-stage';
import { useSettings } from '../lib/settings';
import { sizes } from '../lib/package-facts';
import { activityFunctions, activityProps, activityTokens } from './api';
import { Link } from '../components/link';
import type { DocPage } from './pages';
import { Plaque } from './plaque';
import { PropTable } from './prop-table';
import { C, H2, List, P } from './prose';

function CircleDemo() {
  const { world } = useSettings();
  return <LookStage look={{ ...defaultLook, shape: 'circle' }} world={world} label="Circle preview" className="min-h-[360px]" />;
}

export const activityPage: DocPage = {
  slug: 'activity',
  title: 'Activity',
  lede: 'One small capsule for work that is still running. It fills as jobs progress, and opens when one needs an answer or a retry.',
  sections: [
    { id: 'start', title: 'Start a job' },
    { id: 'calls', title: 'What a job can do' },
    { id: 'ask', title: 'Ask a question' },
    { id: 'reply', title: 'Ask for a typed reply' },
    { id: 'fail', title: 'Offer a retry' },
    { id: 'agents', title: 'Show an AI agent’s work' },
    { id: 'place', title: 'Drag it, or place it' },
    { id: 'circle', title: 'Shrink it to a circle' },
    { id: 'look', title: 'Make it yours' },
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
      <P>Activity is {sizes.activity} kB min+gzip. Use a toast for news that needs no answer, and activity for work people may wait for.</P>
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
      <H2 id="reply">Ask for a typed reply</H2>
      <P>
        <C>askText()</C> opens a field instead of two buttons. Suggestions send in one press. Enter sends and Shift+Enter adds a line. What someone has typed is kept if they put the
        question aside.
      </P>
      <CodeBlock
        label="booking.ts"
        code={`const note = await job.askText('Anything the venue should know?', {
  placeholder: 'Two of us are vegetarian…',
  suggestions: ['We need a quiet room', 'No, that’s all'],
});
if (note === null) return; // the job ended first`}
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
      <H2 id="agents">Show an AI agent’s work</H2>
      <P>
        An agent is a job that searches, reads and sometimes needs a decision. Rename the job as it moves on, and pass its questions to <C>ask()</C>. The two buttons can be any two
        choices, not only yes and no.
      </P>
      <CodeBlock label="agent.ts" code={agentCode} />
      <P>
        <C>agent</C> stands for your own model or framework. <C>ask()</C> also gives <C>false</C> when a job is cancelled, so check for that before using the answer, or it
        reads as the second choice. The demo below is scripted.
      </P>
      <div className="my-6">
        <DemoAgent />
      </div>
      <H2 id="place">Drag it, or place it</H2>
      <P>People can drag or flick the capsule to six places. Every place is marked while they drag, and an outline shows where it will land.</P>
      <div className="my-6">
        <DemoPosition />
      </div>
      <P>
        <C>positions</C> limits the choice, and <C>contained</C> keeps it inside one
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
      <H2 id="circle">Shrink it to a circle</H2>
      <P>
        <C>shape="circle"</C> leaves only the edge and a number, or an icon. It still opens by itself when a job needs someone. If they put that aside, it grows into words, so it is
        clear what is waiting.
      </P>
      <div className="my-6">
        <CircleDemo />
      </div>
      <H2 id="look">Make it yours</H2>
      <P>
        Props cover the common choices and CSS custom properties cover the rest. Try them all in the{' '}
        <Link href="/playground" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          playground
        </Link>
        .
      </P>
      <CodeBlock
        label="app.tsx"
        code={`<ActivityCapsule
  radius={12}
  coat={['#3ddc84', '#3ddc84', '#3ddc84']}
  icons={{ done: <Tada /> }}
  labels={{ later: 'Plus tard', close: 'Fermer' }}
  classNames={{ card: 'font-serif', button: 'uppercase' }}
/>`}
      />
      <CodeBlock
        className="mt-4"
        label="app.css"
        code={`.halo-activity {
  --halo-activity-size: 56px;
  --halo-activity-width: 440px;
  --halo-ring-width: 4px;
}`}
      />
      <P>
        To replace what the closed capsule shows, return it from <C>renderClosed</C>. It sits inside a button, so use text and images, not controls.
      </P>
      <CodeBlock label="app.tsx" code={`<ActivityCapsule renderClosed={({ text, running }) => <><Avatar /> {running} · {text}</>} />`} />
      <Plaque id="activity-tokens" title="Custom properties">
        <PropTable rows={activityTokens} caption="Activity custom properties" nameLabel="Property" />
      </Plaque>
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
