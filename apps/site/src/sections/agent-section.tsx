import { DemoAgent } from '../components/demo-agent';
import { Link } from '../components/link';
import { Section } from '../components/section';

export function AgentSection() {
  return (
    <Section
      id="agents"
      title="A new place for agent work"
      lede={
        <>
          <p className="m-0">People keep working while the agent does. It comes back when it needs a choice, a reply or an approval.</p>
          <Link href="/docs/activity#ai-sdk" className="mt-4 inline-block text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Connect the AI SDK
          </Link>
        </>
      }
    >
      <DemoAgent />
      <p className="mt-4 mb-0 text-label text-ink-soft">Scripted demo, made-up venue.</p>
    </Section>
  );
}
