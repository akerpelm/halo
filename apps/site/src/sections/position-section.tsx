import { DemoPosition } from '../components/demo-position';
import { Section } from '../components/section';

export function PositionSection() {
  return (
    <Section
      id="position"
      title="Put it where it fits"
      lede="People can move it to any of six places. You choose where it starts and which places are allowed."
      wide
    >
      <DemoPosition />
    </Section>
  );
}
