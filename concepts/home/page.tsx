import { useEffect, useState } from 'react';
import sizes from '../../packages/react/sizes.json';
import { Demo } from './demo';
import { Install } from './install';
import { Story } from './story';

const DETAILS = [
  ['It never takes the keyboard', 'A question can open while someone is typing. Focus stays where it was.'],
  ['Alt+J goes straight to it', 'Escape or “Later” puts it aside, and the capsule keeps a Review button.'],
  ['ask() always comes back', 'If the job ends before anyone answers, your code gets false.'],
  ['Screen readers hear what matters', 'Starts, questions, failures and results are announced. Progress is not.'],
] as const;

function useTheme() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);
  return [theme, () => setTheme(theme === 'dark' ? 'light' : 'dark')] as const;
}

export function Page() {
  const [theme, toggle] = useTheme();
  return (
    <>
      <nav>
        <span className="logo">halo</span>
        <a href="https://haloui.dev/docs/getting-started">Docs</a>
        <a href="https://github.com/akerpelm/halo">GitHub</a>
        <button type="button" onClick={toggle}>
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </nav>
      <main>
        <Story theme={theme} />
        <Demo theme={theme} />
        <section className="code" aria-labelledby="code-heading">
          <div>
            <h2 id="code-heading">One call, from anywhere.</h2>
            <p>
              Render <code>{'<ActivityCapsule />'}</code> once. Then call <code>activity()</code> from an event handler, a store or an agent’s tool.
            </p>
          </div>
          <pre tabIndex={0} role="region" aria-label="Example code">
            <code>
              const job = <b>activity</b>(<i>'Writing 3 reminders'</i>);{'\n\n'}
              job.<b>progress</b>(0.4, <i>'2 of 5 invoices read'</i>);{'\n\n'}
              const ok = await job.<b>ask</b>(<i>'Send reminders?'</i>);{'\n'}
              if (ok) await sendAll();{'\n\n'}
              job.<b>done</b>(ok ? <i>'3 reminders sent'</i> : <i>'Not sent'</i>);
            </code>
          </pre>
        </section>
        <section className="details" aria-labelledby="details-heading">
          <h2 id="details-heading">It won’t get in the way.</h2>
          <dl>
            {DETAILS.map(([term, detail]) => (
              <div key={term}>
                <dt>{term}</dt>
                <dd>{detail}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section className="close">
          <h2>Put your first job on screen.</h2>
          <Install />
          <p className="small">
            {sizes.activity} kB min+gzip, plus {sizes.styles} kB of CSS. No dependencies besides React. MIT.
          </p>
        </section>
      </main>
      <footer>
        <p className="small">Concept. activity() is built on a branch and not in the published package yet.</p>
      </footer>
    </>
  );
}
