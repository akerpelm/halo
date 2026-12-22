import { Section } from '../components/section';

const ideas = [
  ['Start from the capsule', 'Type a request into it, not only a reply. It goes off, works, and comes back when it needs you.'],
  ['More ready-made agent connections', 'The AI SDK works today. Other agent frameworks could plug in the same way.'],
] as const;

export function FutureSection() {
  return (
    <Section id="next" title="Where this could go" lede="Ideas we’re exploring. Neither exists yet.">
      <dl className="m-0 grid gap-8">
        {ideas.map(([term, detail]) => (
          <div key={term} className="border-t border-line pt-4">
            <dt className="font-display text-title font-semibold tracking-[-0.015em]">{term}</dt>
            <dd className="m-0 mt-2 max-w-[56ch] text-body leading-[1.55] text-pretty text-ink-soft">{detail}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}
