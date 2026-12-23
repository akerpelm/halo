import { Link } from '../components/link';
import { Mark } from '../components/nav';
import { version } from '../lib/package-facts';
import { GITHUB_URL, NPM_URL } from '../lib/site';

const links = [
  ['Docs', '/docs/getting-started'],
  ['Playground', '/playground'],
  ['For agents', '/docs/agents'],
  ['GitHub', GITHUB_URL],
  ['npm', NPM_URL],
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 text-ui sm:px-8">
        <p className="m-0 flex items-center gap-2 font-medium text-ink">
          <Mark className="mt-1 h-[9px] w-6" />
          Halo {version}
        </p>
        <nav aria-label="Footer">
          <ul className="m-0 flex list-none flex-wrap gap-x-6 gap-y-1 p-0">
            {links.map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="inline-flex min-h-6 items-center text-ink-soft no-underline hover:text-ink pointer-coarse:min-h-11">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </footer>
  );
}
