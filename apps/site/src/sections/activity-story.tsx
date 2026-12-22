import { ActivityCapsule } from 'halo-ui-react/activity';
import { useEffect, useRef, useState } from 'react';
import { CapsuleGlow } from '../components/capsule-glow';
import { InstallChip } from '../components/install-chip';
import { Link } from '../components/link';
import { StoryChapter } from '../components/story-chapter';
import { useSettings } from '../lib/settings';
import { type Answer, FIRST_PROGRESS, type Moment, createStoryJob } from '../lib/story-job';
import { useInView } from '../lib/use-in-view';

const MOMENTS: readonly Moment[] = ['running', 'running', 'ask', 'fail', 'done'];
const FILL_BY_SCROLL = 0.24;

export function ActivityStory() {
  const { world, theme } = useSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [answer, setAnswer] = useState<Answer>('waiting');
  const [progress, setProgress] = useState(FIRST_PROGRESS);
  const inView = useInView(sectionRef, '-40% 0px -50% 0px');

  useEffect(() => {
    if (!inView) return;
    const job = createStoryJob(setAnswer, setProgress);
    let frame = 0;
    const read = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const line = window.innerHeight * 0.62;
      const passed = [...section.querySelectorAll('[data-chapter]')].filter((chapter) => chapter.getBoundingClientRect().top < line).length;
      const scrolled = -section.getBoundingClientRect().top / (window.innerHeight * 1.3);
      job.show(MOMENTS[Math.max(0, passed - 1)] ?? 'done');
      job.report(FIRST_PROGRESS + FILL_BY_SCROLL * Math.min(1, Math.max(0, scrolled)));
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(read);
    };
    read();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(frame);
      job.end();
    };
  }, [inView]);

  return (
    <section ref={sectionRef} id="top" aria-labelledby="hero-heading" className="relative -mt-16 overflow-x-clip">
      <div className="pointer-events-none absolute inset-0 z-[3]">
        <div className="sticky top-0 h-svh">
          <div ref={capsuleRef} className="story-capsule">
            {inView && (
              <>
                <CapsuleGlow hostRef={capsuleRef} />
                <ActivityCapsule contained position="top-center" positions={[]} offset={0} world={world} theme={theme} spring="gentle" />
              </>
            )}
          </div>
        </div>
      </div>

      <div data-chapter className="flex h-svh flex-col items-center justify-between px-5 pt-[clamp(96px,14svh,150px)] pb-[17svh] text-center">
        <div>
          <h1 id="hero-heading" className="m-0 mx-auto max-w-[15ch] text-[clamp(2.7rem,min(7vw,10.5svh),5.6rem)] leading-[0.96] font-semibold tracking-[-0.042em]">
            Show people what’s still running.
          </h1>
          <p className="mx-auto mt-4 mb-0 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-[1.5] text-ink-soft">
            Halo is a React component for background work: uploads, exports, AI agents. It stays out of the way until a job needs someone.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <InstallChip />
          <Link href="/docs/activity" className="inline-flex min-h-11 items-center rounded-md px-1 text-ui font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Read the docs
          </Link>
        </div>
      </div>

      <StoryChapter title="Small while things go well." body="One quiet line. The edge fills as the job does.">
        job.progress(<span className="tabular-nums">{progress.toFixed(2)}</span>)
      </StoryChapter>
      <StoryChapter tall title="When it needs an answer, it asks." body="The job waits. Your code gets true or false.">
        const ok = await job.ask('Send reminders?'){' '}
        <span className={answer === 'waiting' ? 'text-ink-faint' : 'font-bold'}>{answer === 'waiting' ? '// waiting for you' : `// ${answer}`}</span>
      </StoryChapter>
      <StoryChapter tall title="When something breaks, it says how to fix it." body="The reason and the button, in the same place.">
        job.fail('1 of 3 emails bounced', {'{ retry }'})
      </StoryChapter>
      <StoryChapter title="Finished work waits to be seen." body="The result stays until someone clears it.">
        job.done('3 reminders sent')
      </StoryChapter>
    </section>
  );
}
