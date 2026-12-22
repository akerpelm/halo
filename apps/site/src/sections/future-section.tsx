import { Section } from '../components/section';

const ideas = [
  ['Ready-made agent connections', 'Plug in the agent framework you already use, instead of wiring each step by hand.'],
  ['Start from the capsule', 'Type a request into it, not only a reply. It goes off, works, and comes back when it needs you.'],
  ['On any page, or on your desktop', 'The same capsule as a browser extension or an app of its own, with your own API key.'],
] as const;

export function FutureSection() {
  return (
    <Section id="next" title="Where this could go" lede="Ideas we’re exploring. None of these exist yet.">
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
