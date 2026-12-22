import type { ReactNode } from 'react';
import { cn } from '../lib/cn';

type StoryChapterProps = { title: string; body: string; children: ReactNode; tall?: boolean };

export function StoryChapter({ title, body, children, tall = false }: StoryChapterProps) {
  return (
    <div data-chapter className={cn('flex h-svh flex-col items-center justify-between px-5 pt-[clamp(88px,14svh,150px)] pb-[25svh] text-center', tall && 'pb-[5svh]')}>
      <div>
        <h2 className="m-0 mx-auto max-w-[21ch] text-[clamp(2.1rem,min(4.6vw,7.6svh),3.8rem)] leading-[1.02] font-semibold tracking-[-0.035em]">{title}</h2>
        <p className="mx-auto mt-4 mb-0 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-[1.5] text-ink-soft">{body}</p>
      </div>
      <code className="max-w-full text-label text-ink sm:text-ui">{children}</code>
    </div>
  );
}
