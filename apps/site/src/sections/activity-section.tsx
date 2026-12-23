import { DemoActivity } from '../components/demo-activity';
import { Section } from '../components/section';

export function ActivitySection() {
  return (
    <Section
      id="activity"
      title="Switch pages. The work keeps going."
      lede="Start a few jobs, then change page. Each one gets its own part of the edge."
      className="border-t-0"
      wide
    >
      <DemoActivity autoStart />
      <p className="mt-4 mb-0 text-label text-ink-soft">Simulated jobs, made-up data.</p>
    </Section>
  );
}
