import { DemoActivity } from '../components/demo-activity';
import { Section } from '../components/section';

export function ActivitySection() {
  return (
    <Section
      id="activity"
      title="Switch pages. The work keeps going."
      lede="Start a few jobs, then move between Invoices, Clients and Reports. They stay in one place, each with its own part of the edge."
      className="border-t-0"
      wide
    >
      <DemoActivity autoStart />
      <p className="mt-4 mb-0 text-label text-ink-soft">A made-up invoicing app with simulated jobs, running the real component.</p>
    </Section>
  );
}
