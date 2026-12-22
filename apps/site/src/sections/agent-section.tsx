import { CodeBlock } from '../components/code-block';
import { DemoAgent } from '../components/demo-agent';
import { Section } from '../components/section';
import { Link } from '../components/link';
import { agentCode } from '../lib/agent-code';

export function AgentSection() {
  return (
    <Section
      id="agents"
      title="A new place for agent work"
      lede="A chat makes people sit and watch. Here the agent goes off, people keep working, and it comes to them only when it needs a choice, a reply or an approval."
      wide
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <DemoAgent />
        <CodeBlock label="agent.ts" code={agentCode} />
      </div>
      <p className="mt-4 mb-0 max-w-[68ch] text-label text-ink-soft">
        The agent here is scripted and its venue is made up; the capsule and the questions are real. In your app, <code>agent</code> is whichever model or framework you use. With the AI SDK,{' '}
        <Link href="/docs/activity#ai-sdk" className="text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
          one hook connects it
        </Link>
        .
      </p>
    </Section>
  );
}
