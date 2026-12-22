import { DemoPosition } from '../components/demo-position';
import { Section } from '../components/section';

export function PositionSection() {
  return (
    <Section
      id="position"
      title="Put it where it fits"
      lede="Six places, by drag, flick or keyboard. You choose the first one, which ones are allowed, and whether to remember where someone left it."
      wide
    >
      <DemoPosition />
    </Section>
  );
}
