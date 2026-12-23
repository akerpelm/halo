import { Button } from '../components/button';
import { Link } from '../components/link';
import { MaterialSample } from '../components/material-sample';
import { Section } from '../components/section';
import { useSettings } from '../lib/settings';
import { allWorlds, worldName, worlds } from '../lib/worlds';

export function WorldsSection() {
  const { world, setWorld } = useSettings();
  const current = allWorlds.find((w) => w.value === world) ?? { value: world, name: worldName(world), line: '' };
  return (
    <Section
      id="worlds"
      title="Worlds"
      lede={
        <>
          <p className="m-0">Nine looks that work on every component. Pick one and this whole site changes.</p>
          <Link href="/docs/worlds" className="mt-4 inline-block text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Compare all nine
          </Link>
        </>
      }
    >
      <div className="grid gap-x-8 gap-y-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
        <MaterialSample world={current.value} />
        <div className="grid content-center gap-3" aria-live="polite">
          <h3 className="m-0 text-title font-semibold tracking-[-0.02em]">{current.name}</h3>
          <p className="m-0 text-body leading-[1.55] text-ink-soft">{current.line}</p>
          <code className="text-label text-ink-faint">world="{current.value}"</code>
        </div>
      </div>
      <ul aria-label="Worlds" className="m-0 mt-6 flex list-none flex-wrap gap-1.5 p-0">
        {worlds.map(({ value, name }) => (
          <li key={value}>
            <Button size="sm" tone={value === current.value ? 'primary' : 'quiet'} aria-pressed={value === current.value} onClick={() => setWorld(value)}>
              {name}
            </Button>
          </li>
        ))}
      </ul>
    </Section>
  );
}
