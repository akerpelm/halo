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
import { C, H2, H3, List, P } from './prose';

const link = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

function CircleDemo() {
  const { world } = useSettings();
  return <LookStage look={{ ...defaultLook, shape: 'circle' }} world={world} label="Circle preview" className="min-h-[360px]" />;
}

export const activityPage: DocPage = {
  slug: 'activity',
  title: 'Activity',
  lede: 'One small capsule for work that is still running. It follows people around your app, and speaks up when a job finishes, fails or needs an answer.',
  sections: [
    { id: 'start', title: 'Start a job' },
    { id: 'when', title: 'When to use it' },
    { id: 'request', title: 'Wrap a request' },
    { id: 'progress', title: 'Show progress' },
    { id: 'ask', title: 'Ask a question' },
    { id: 'fail', title: 'Offer a retry' },
    { id: 'agents', title: 'Show an AI agent’s work' },
    { id: 'ai-sdk', title: 'Connect the AI SDK' },
    { id: 'place', title: 'Drag it, or place it' },
    { id: 'look', title: 'Change the look' },
    { id: 'reference', title: 'Reference' },
  ],
  body: () => (
    <>
      <H2 id="start">Start a job</H2>
      <P>Render the capsule once, near the root of your app. Nothing shows until a job starts.</P>
      <CodeBlock
        label="app.tsx"
        code={`import { ActivityCapsule } from 'halo-ui-react/activity';
import 'halo-ui-react/styles.css';

<ActivityCapsule />`}
      />
      <P>
        Then wrap your work in <C>activity.run()</C>. You can call it anywhere, including outside React.
      </P>
      <CodeBlock
        label="export-report.ts"
        code={`import { activity } from 'halo-ui-react/activity';

const report = await activity.run(
  'Exporting Q4 report',
  async (job, signal) => job.receive(await fetch('/api/reports/q4', { signal })).blob(),
  { done: 'Q4 report ready', failed: 'Export stopped' },
);`}
      />
      <div className="my-6">
        <DemoActivity />
      </div>
      <P>Activity is {sizes.activity} kB min+gzip.</P>
      <H2 id="when">When to use it</H2>
      <List
        items={[
          'Use activity for work that takes more than a few seconds or may need a person: exports, uploads, imports, AI agents.',
          'Use a spinner on the button when the work takes about a second, or when people have to wait on that screen anyway.',
          'Use a toast for news that needs no answer.',
        ]}
      />
      <H2 id="request">Wrap a request</H2>
      <P>
        <C>activity.run()</C> returns what your function returns. Pass the <C>signal</C> to your request so that Cancel stops it. To use the result in the finished job, make{' '}
        <C>done</C> a function:
      </P>
      <CodeBlock
        label="export-report.ts"
        code={`done: (report) => ({
  title: 'Q4 report ready',
  action: { label: 'Download', onClick: () => download(report) },
}),`}
      />
      <P>
        After a failure the promise keeps waiting, because someone may press Try again. It resolves if a later try works, and rejects if they dismiss the job or cancel.
      </P>
      <P>
        Try again runs your whole function again. Set <C>retry: false</C> for work that must not run twice, such as a payment. The promise then rejects at once.
      </P>
      <P>
        <Link href="/docs/requests" className={link}>
          Connect your requests
        </Link>{' '}
        has examples for axios, TanStack Query, server actions and long server jobs.
      </P>
      <H2 id="progress">Show progress</H2>
      <P>
        Without a percentage, a light travels along the edge, and after five seconds the job says how long it has been going. Press Sync bank above to see it. When you have real
        numbers, pass them to <C>job.progress()</C>. Pass <C>undefined</C> to go back to the light.
      </P>
      <P>
        If your work is not one function, call <C>activity()</C> and end the job yourself with <C>done</C>, <C>fail</C> or <C>dismiss</C>.
      </P>
      <CodeBlock
        label="import.ts"
        code={`const job = activity('Importing clients', { onCancel: stopImport });
job.progress(0.4, 'Row 136 of 340');
job.update('Checking for duplicates');
job.progress(undefined);
job.done('340 clients imported');`}
      />
      <H2 id="ask">Ask a question</H2>
      <P>
        <C>ask()</C> opens the capsule and waits for one of two buttons. Before something that sends, spends or deletes, list exactly what will happen in <C>facts</C>.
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
        The confirm button stands out by default. Use <C>{"emphasis: 'none'"}</C> when neither answer is the expected one.
      </P>
      <P>
        <C>askText()</C> opens a text field instead. Suggestions send in one press.
      </P>
      <CodeBlock
        label="booking.ts"
        code={`const note = await job.askText('Anything the venue should know?', {
  placeholder: 'Two of us are vegetarian…',
  suggestions: ['We need a quiet room', 'No, that’s all'],
});`}
      />
      <P>
        If the job ends before anyone answers, <C>ask()</C> gives <C>false</C> and <C>askText()</C> gives <C>null</C>. To take a question back while the job carries on, abort the{' '}
        <C>signal</C> you passed with it. You get the same values.
      </P>
      <H2 id="fail">Offer a retry</H2>
      <P>
        <C>activity.run()</C> offers Try again for you. For a job you end yourself, say what stopped and name the button after what it does.
      </P>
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
        Start one job per run, and pass the agent’s questions to <C>ask()</C>. The buttons can be any two choices. Here <C>agent</C> stands for your own model or framework.
      </P>
      <CodeBlock label="agent.ts" code={agentCode} />
      <P>
        Check for a cancelled job before you use an answer. Otherwise the <C>false</C> from <C>ask()</C> reads as the second choice.
      </P>
      <P>This demo is scripted:</P>
      <div className="my-6">
        <DemoAgent />
      </div>
      <H2 id="ai-sdk">Connect the AI SDK</H2>
      <P>
        Pass what <C>useChat()</C> returns to <C>useChatActivity()</C>. It shows the agent’s steps, asks for each tool approval, and offers a retry if the request fails. Call it in a
        component that stays mounted, such as your layout. It is tested against AI SDK 7.
      </P>
      <CodeBlock label="assistant.tsx" code={chatCode} />
      <List
        items={[
          <>
            Keep <C>sendAutomaticallyWhen</C>. Without it, the agent does not carry on after an answer until your app sends the next message.
          </>,
          <>
            Decide on your server which tools need approval, with <C>toolApproval</C> on <C>streamText()</C>. Trying again asks for the whole reply again, so tools that need no approval can run twice.
          </>,
          <>
            <C>done</C> also shows when the agent finishes after someone said no, so word it to fit both.
          </>,
          <>
            An approval names the tool and lists everything the agent wants to run it with. Use <C>approval</C> to say it in your own words.
          </>,
          'If someone cancels, or answers in your chat instead, the capsule never sends an answer for them.',
        ]}
      />
      <H2 id="place">Drag it, or place it</H2>
      <P>People can drag or flick the capsule to six places.</P>
      <div className="my-6">
        <DemoPosition />
      </div>
      <P>
        Use <C>positions</C> to limit the choice. To remember where someone put it, control the position:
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
      <H2 id="look">Change the look</H2>
      <P>
        Use props for the common choices and CSS custom properties for the rest. The{' '}
        <Link href="/playground" className={link}>
          playground
        </Link>{' '}
        writes the code for you.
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
      <H3>Shrink it to a circle</H3>
      <P>
        <C>shape="circle"</C> leaves only the edge and a number or an icon. It still opens when a job needs someone.
      </P>
      <div className="my-6">
        <CircleDemo />
      </div>
      <H3>Draw the closed capsule yourself</H3>
      <P>
        Return text and images from <C>renderClosed</C>, not controls: they sit inside a button.
      </P>
      <CodeBlock label="app.tsx" code={`<ActivityCapsule renderClosed={({ text, running }) => <><Avatar /> {running} · {text}</>} />`} />
      <H2 id="reference">Reference</H2>
      <P>
        For the keyboard shortcut and what screen readers hear, see{' '}
        <Link href="/docs/accessibility#activity" className={link}>
          Accessibility
        </Link>
        .
      </P>
      <Plaque id="activity-functions" title="Functions">
        <PropTable rows={activityFunctions} caption="activity functions" nameLabel="Function" />
      </Plaque>
      <Plaque id="activity-props" title="ActivityCapsule" count={activityProps.length}>
        <PropTable rows={activityProps} caption="ActivityCapsule props" />
      </Plaque>
      <Plaque id="activity-tokens" title="Custom properties">
        <PropTable rows={activityTokens} caption="Activity custom properties" nameLabel="Property" />
      </Plaque>
      <Plaque id="chat-activity-options" title="useChatActivity options">
        <PropTable rows={chatActivityOptions} caption="useChatActivity options" nameLabel="Option" />
      </Plaque>
    </>
  ),
};
