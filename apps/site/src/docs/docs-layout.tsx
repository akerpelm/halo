import { type CSSProperties, useLayoutEffect, useRef } from 'react';
import { Toaster } from 'halo-ui-react/toast';
import { Link } from '../components/link';
import { PageTransition } from '../components/page-transition';
import { cn } from '../lib/cn';
import { useSettings } from '../lib/settings';
import { docGroups } from '../routes';
import { type DocPage, docPages } from './pages';
import { DocsMenu } from './docs-menu';
import { PageActions } from './page-actions';

const ownScroll = '-m-1 max-h-[calc(100dvh-8rem)] overflow-y-auto p-1 [scrollbar-width:thin]';

export function DocsLayout({ slug }: { slug: string }) {
  const { theme } = useSettings();
  const index = Math.max(0, docPages.findIndex((p) => p.slug === slug));
  const page = docPages[index] as DocPage;
  const previous = docPages[index - 1];
  const next = docPages[index + 1];
  const menu = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    const nav = menu.current;
    const link = nav?.querySelector('[aria-current="page"]');
    if (!nav || !link) return;
    const [box, item] = [nav.getBoundingClientRect(), link.getBoundingClientRect()];
    if (item.bottom > box.bottom) nav.scrollTop += item.bottom - box.bottom + 24;
    if (item.top < box.top) nav.scrollTop -= box.top - item.top + 24;
  }, [slug]);

  return (
    <>
    <DocsMenu page={page} />
    <div className="mx-auto grid max-w-[1240px] grid-cols-[minmax(0,1fr)] gap-x-12 px-4 pt-6 pb-24 sm:px-8 lg:grid-cols-[200px_minmax(0,1fr)] lg:pt-10 xl:grid-cols-[200px_minmax(0,1fr)_180px]">
      <Toaster id="custom" label="Midnight demo notifications" world="midnight" theme={theme} position="bottom-left" style={{ '--vt-name': 'custom-toaster' } as CSSProperties} />

      <nav ref={menu} aria-label="Docs" className={cn('min-w-0 max-lg:hidden lg:sticky lg:top-24 lg:self-start', ownScroll)} style={{ viewTransitionName: 'docs-sidebar' }}>
        {docGroups.map(({ group, routes }) => (
          <div key={group} className="mb-5">
            <p className="m-0 mb-2 px-3 text-caption font-medium tracking-[0.02em] text-ink-faint uppercase">{group}</p>
            <ul className="m-0 grid list-none gap-0.5 p-0">
              {routes.map((p) => (
                <li key={p.slug}>
                  <Link
                    href={p.path}
                    aria-current={p.slug === page.slug ? 'page' : undefined}
                    className={cn(
                      'flex min-h-9 items-center rounded-lg px-3 text-ui no-underline transition-colors duration-150 pointer-coarse:min-h-11',
                      p.slug === page.slug ? 'bg-ink/[0.08] font-medium text-ink' : 'text-ink-soft hover:bg-ink/[0.04] hover:text-ink',
                    )}
                  >
                    {p.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>

      <PageTransition key={page.slug}>
      <article className="min-w-0">
        <header className="border-b border-line pb-8">
            <h1 className="m-0 text-[clamp(2.25rem,4.4vw,3.25rem)] leading-[1.05] font-semibold tracking-[-0.03em]">{page.title}</h1>
            <p className="mt-4 mb-0 max-w-[60ch] text-lead leading-[1.55] text-pretty text-ink-soft">{page.lede}</p>
            <PageActions slug={page.slug} />
        </header>
        {page.body()}
        <nav aria-label="Previous and next" className="mt-16 grid gap-3 border-t border-line pt-6 sm:grid-cols-2">
          {previous ? (
            <Link href={`/docs/${previous.slug}`} className="group grid rounded-2xl p-4 no-underline shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-ink/[0.03]">
              <span className="text-label text-ink-faint">Previous</span>
              <span className="text-body font-medium text-ink">{previous.title}</span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/docs/${next.slug}`} className="grid rounded-2xl p-4 text-right no-underline shadow-[inset_0_0_0_1px_var(--line)] transition-colors hover:bg-ink/[0.03]">
              <span className="text-label text-ink-faint">Next</span>
              <span className="text-body font-medium text-ink">{next.title}</span>
            </Link>
          )}
        </nav>
      </article>
      </PageTransition>

      <nav aria-label="On this page" className={cn('hidden xl:sticky xl:top-24 xl:block xl:self-start', ownScroll)} style={{ viewTransitionName: 'docs-outline' }}>
        <p className="m-0 mb-3 text-caption font-medium tracking-[0.02em] text-ink-faint uppercase">On this page</p>
        <ul className="m-0 grid list-none gap-1.5 border-l border-line p-0">
          {page.sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-0.5 pl-3 text-label text-ink-soft no-underline hover:border-ink hover:text-ink">
                {s.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
    </>
  );
}
