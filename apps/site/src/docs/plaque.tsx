import type { ReactNode } from 'react';

export function Plaque({ id, title, count, children }: { id: string; title: string; count?: number; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-title`} className="mt-8 scroll-mt-32 rounded-2xl px-5 pt-4 pb-1 shadow-[inset_0_0_0_1px_var(--line)] sm:px-6 lg:scroll-mt-24">
      <h3 id={`${id}-title`} className="m-0 flex items-baseline justify-between gap-4 font-display text-title font-semibold tracking-[-0.015em] text-ink">
        {title}
        {count !== undefined && (
          <span data-md-skip className="font-sans text-label font-normal text-ink-faint">
            {count} props
          </span>
        )}
      </h3>
      {children}
    </section>
  );
}
