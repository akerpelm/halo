import { buttonClass } from '../components/button';
import { Link } from '../components/link';
import { cn } from '../lib/cn';

const doors = [
  { title: 'Build your own', body: 'Pick a toast, drawer, popover or swipe row, layer it up, and take the code or an agent prompt.', href: '/playground', cta: 'Open the playground' },
  { title: 'Pick a world', body: 'Nine glass worlds, each in light and dark, or write your own in CSS.', href: '/docs/worlds', cta: 'Worlds' },
  { title: 'Hand it to an agent', body: 'One plain-text file with the whole API, plus prompts for background work, AI agents and migrations.', href: '/docs/agents', cta: 'For agents' },
] as const;

export function NextSteps() {
  return (
    <section aria-labelledby="next-steps" className="border-t border-line">
      <div className="mx-auto max-w-[1240px] px-4 py-24 sm:px-8">
        <h2 id="next-steps" className="m-0 text-[clamp(2.25rem,4.4vw,3.5rem)] leading-[1] font-semibold tracking-[-0.03em]">
          Put your first job on screen.
        </h2>
        <p className="mt-5 mb-0 max-w-[44ch] text-lead leading-[1.55] text-ink-soft">
          Install the package, render one <code className="text-[0.92em] whitespace-nowrap">{'<ActivityCapsule />'}</code>, and call <code className="text-[0.92em]">activity()</code> from anywhere.
        </p>
        <Link href="/docs/activity" className={cn(buttonClass({ tone: 'primary', size: 'lg' }), 'mt-8')}>
          Get started
        </Link>
        <ul className="m-0 mt-16 grid list-none gap-x-8 gap-y-10 p-0 md:grid-cols-3">
          {doors.map((door) => (
            <li key={door.href} className="grid content-start gap-3 border-t border-line pt-4">
              <h3 className="m-0 font-display text-title font-semibold tracking-[-0.015em]">{door.title}</h3>
              <p className="m-0 text-body leading-[1.55] text-ink-soft">{door.body}</p>
              <div className="flex flex-wrap gap-2">
                <Link href={door.href} className={buttonClass({ tone: 'outline', size: 'sm' })}>
                  {door.cta}
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
