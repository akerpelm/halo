import { CopyButton } from '../components/copy-button';

export function PageActions({ slug }: { slug: string }) {
  const markdown = `/docs/${slug}.md`;
  return (
    <div className="mt-6 -ml-2.5 flex flex-wrap items-center gap-1">
      <CopyButton text={() => fetch(markdown).then((page) => (page.ok ? page.blob() : Promise.reject(new Error(page.statusText))))} label="Copy page" className="h-9 text-label" />
      <a href={markdown} className="inline-flex h-9 items-center rounded-full px-2.5 text-label font-medium text-ink-soft no-underline hover:bg-ink/[0.07] hover:text-ink pointer-coarse:h-11">
        View as Markdown
      </a>
    </div>
  );
}
