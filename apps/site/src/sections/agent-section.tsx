import { CodeBlock } from '../components/code-block';
import { DemoAgent } from '../components/demo-agent';
import { Section } from '../components/section';
import { agentCode } from '../lib/agent-code';

export function AgentSection() {
  return (
    <Section
      id="agents"
      title="Let your agent ask"
      lede="An agent goes off to search. People keep working. When it needs something, the question comes to them. They press a button or type a reply, and it carries on."
      wide
    >
      <div className="grid gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
        <DemoAgent />
        <CodeBlock label="agent.ts" code={agentCode} />
      </div>
      <p className="mt-4 mb-0 max-w-[68ch] text-label text-ink-soft">
        The agent here is scripted and its venue is made up; the capsule and the questions are real. In your app, <code>agent</code> is whichever model or framework you use.
      </p>
    </Section>
  );
}
