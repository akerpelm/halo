import { DemoActivity } from '../components/demo-activity';
import { Section } from '../components/section';

export function ActivitySection() {
  return (
    <Section
      id="activity"
      title="Several jobs, one place"
      lede="Each job gets its own section of the edge. Start all three, and switch tabs while they run."
      className="border-t-0"
      wide
    >
      <DemoActivity autoStart />
      <p className="mt-4 mb-0 text-label text-ink-soft">A made-up invoicing app with simulated jobs, running the real component.</p>
    </Section>
  );
}
