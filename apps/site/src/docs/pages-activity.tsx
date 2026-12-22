import { CodeBlock } from '../components/code-block';
import { DemoActivity } from '../components/demo-activity';
import { DemoAgent } from '../components/demo-agent';
import { DemoPosition } from '../components/demo-position';
import { agentCode } from '../lib/agent-code';
import { chatCode } from '../lib/chat-code';
import { defaultLook } from '../lib/activity-look';
import { LookStage } from '../components/look-stage';
import { useSettings } from '../lib/settings';
import { sizes } from '../lib/package-facts';
import { activityFunctions, activityProps, activityTokens, chatActivityOptions } from './api';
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
  lede: 'One small capsule for work that is still running. It stays with people as they move around your app, and speaks up when a job finishes, fails or needs an answer.',
  sections: [
    { id: 'start', title: 'Start a job' },
    { id: 'when', title: 'When to use it' },
    { id: 'request', title: 'Wrap a request' },
    { id: 'calls', title: 'What a job can do' },
    { id: 'unknown', title: 'When you can’t tell how far along it is' },
    { id: 'ask', title: 'Ask a question' },
    { id: 'reply', title: 'Ask for a typed reply' },
    { id: 'fail', title: 'Offer a retry' },
    { id: 'agents', title: 'Show an AI agent’s work' },
    { id: 'ai-sdk', title: 'Connect the AI SDK' },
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
        Render <C>{'<ActivityCapsule />'}</C> once near the root, then wrap your work in <C>activity.run()</C> from anywhere, including outside React. Nothing shows until a job starts.
      </P>
      <CodeBlock
        label="export.ts"
        code={`import { ActivityCapsule, activity } from 'halo-ui-react/activity';

<ActivityCapsule />

await activity.run('Exporting Q4 report', (job, signal) => exportReport({ signal }), {
  done: (report) => ({
    title: 'Q4 report ready',
    action: { label: 'Download', onClick: () => download(report) },
  }),
  failed: 'Export stopped',
});`}
      />
      <div className="my-6">
        <DemoActivity />
      </div>
      <P>Activity is {sizes.activity} kB min+gzip.</P>
      <H2 id="when">When to use it</H2>
      <List
        items={[
          'Use activity for work that takes more than a few seconds, or that may need a person: exports, uploads, imports, AI agents.',
          'Use a spinner on the button when the work takes about a second, or when people have to wait on that screen anyway.',
          'Use a toast for news that needs no answer.',
        ]}
      />
      <H2 id="request">Wrap a request</H2>
      <P>
        <C>activity.run()</C> gives you back what your function returns. It shows the job as working, then finished or failed. Cancel aborts the <C>signal</C>, so pass it on to your
        request. <C>job.receive()</C> throws on an error status, which <C>fetch()</C> does not do by itself.
      </P>
      <CodeBlock
        label="export-report.ts"
        code={`const report = await activity.run(
  'Exporting Q4 report',
  async (job, signal) => job.receive(await fetch('/api/reports/q4', { signal })).blob(),
  { done: 'Q4 report ready', failed: 'Export stopped' },
);`}
      />
      <P>
        After a failure the promise keeps waiting, because someone may press Try again. It resolves if a later try works, and rejects if they dismiss the job or cancel. Set{' '}
        <C>retry: false</C> for work that must not run twice, such as a payment: it then rejects at once.
      </P>
      <P>
        For axios, TanStack Query, server actions and long server jobs, see{' '}
        <Link href="/docs/requests" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          Connect your requests
        </Link>
        .
      </P>
      <H2 id="calls">What a job can do</H2>
      <P>
        Your function gets the job as its first argument, so it can report progress or ask a question. When the work is not one function, call <C>activity()</C> and finish the job
        yourself.
      </P>
      <CodeBlock
        label="import.ts"
        code={`const job = activity('Importing clients');
job.progress(0.4, 'Row 136 of 340');
job.done('340 clients imported');`}
      />
      <PropTable rows={activityFunctions} caption="activity functions" nameLabel="Function" />
      <H2 id="unknown">When you can’t tell how far along it is</H2>
      <P>
        Many requests only say when they finish. Leave <C>progress()</C> out, and a short light travels along the edge with no percentage. After five seconds the job also says how long it has been going. Press Sync bank above to see it. If you know which step it is on, say so with <C>update()</C>. Pass <C>undefined</C> to go back to
        that state, for example when an upload is sent and the server is still working on it.
      </P>
      <CodeBlock
        label="upload.ts"
        code={`const job = activity('Uploading photo');
request.upload.onprogress = ({ loaded, total, lengthComputable }) => {
  job.progress(lengthComputable ? loaded / total : undefined);
};
request.upload.onload = () => job.progress(undefined, 'Processing');
request.onload = () => job.done('Photo uploaded');`}
      />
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
      <P>
        Before something that sends, spends or deletes, list exactly what will happen in <C>facts</C>. When neither answer is the expected one, set <C>emphasis</C> to{' '}
        <C>none</C> so both buttons look the same.
      </P>
      <CodeBlock
        label="payment.ts"
        code={`const ok = await job.ask('Send this payment?', {
  facts: [
    { label: 'To', value: 'Sala Norte' },
    { label: 'Amount', value: '€420.00' },
  ],
  confirm: 'Send €420.00',
  deny: 'Don’t send',
  emphasis: 'none',
});`}
      />
      <P>
        If the question stops mattering, abort the <C>signal</C> you passed. The question goes away and the job carries on.
      </P>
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
      <H2 id="ai-sdk">Connect the AI SDK</H2>
      <P>
        <C>useChatActivity()</C> takes what <C>useChat()</C> returns and shows it as one job: what the agent is doing, each tool that needs approval, a retry if the request fails, and
        the result. Call it in a component that stays mounted, such as your layout. It adds no dependency, and it is tested against AI SDK 7.
      </P>
      <CodeBlock label="assistant.tsx" code={chatCode} />
      <P>
        By default an approval names the tool, lists everything the agent wants to run it with, and favours neither button. Use <C>approval</C> to say it in your own words. If someone
        cancels, or answers in your chat instead, the capsule never sends an answer for them. Decide which tools need approval on your server.
      </P>
      <P>
        <C>sendAutomaticallyWhen</C> is what makes the agent carry on after an answer. Without it, the job keeps running until your app sends the next message. Trying again asks for the
        whole reply again, so tools that need no approval can run twice.
      </P>
      <PropTable rows={chatActivityOptions} caption="useChatActivity options" nameLabel="Option" />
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
