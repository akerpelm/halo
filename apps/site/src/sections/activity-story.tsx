import { ActivityCapsule } from 'halo-ui-react/activity';
import { useEffect, useRef, useState } from 'react';
import { CapsuleGlow } from '../components/capsule-glow';
import { InstallChip } from '../components/install-chip';
import { Link } from '../components/link';
import { StoryChapter } from '../components/story-chapter';
import { useSettings } from '../lib/settings';
import { type Answer, type Moment, createStoryJob } from '../lib/story-job';
import { useInView } from '../lib/use-in-view';

const MOMENTS: readonly Moment[] = ['start', 'step', 'ask', 'fail', 'done'];

export function ActivityStory() {
  const { world, theme } = useSettings();
  const sectionRef = useRef<HTMLElement>(null);
  const capsuleRef = useRef<HTMLDivElement>(null);
  const [answer, setAnswer] = useState<Answer>('waiting');
  const inView = useInView(sectionRef, '-40% 0px -50% 0px');

  useEffect(() => {
    if (!inView) return;
    const job = createStoryJob(setAnswer);
    let frame = 0;
    const read = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const line = window.innerHeight * 0.62;
      const passed = [...section.querySelectorAll('[data-chapter]')].filter((chapter) => chapter.getBoundingClientRect().top < line).length;
      job.show(MOMENTS[Math.max(0, passed - 1)] ?? 'done');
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
            Start it. Carry on.
          </h1>
          <p className="mx-auto mt-4 mb-0 max-w-[46ch] text-[clamp(17px,1.5vw,20px)] leading-[1.5] text-ink-soft">
            Halo shows background work in React: exports, uploads, AI agents. It speaks up when a job finishes, fails or needs an answer.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
          <InstallChip />
          <Link href="/docs/activity" className="inline-flex min-h-11 items-center rounded-md px-1 text-ui font-medium text-ink underline decoration-line underline-offset-4 hover:decoration-ink">
            Read the docs
          </Link>
        </div>
      </div>

      <StoryChapter title="Nobody has to wait for it." body="One quiet line says what the job is doing now, on whatever page they are on.">
        job.update('Writing 3 reminders')
      </StoryChapter>
      <StoryChapter tall title="When it needs an answer, it asks." body="The job waits. Your code gets true or false.">
        const ok = await job.ask('Send reminders?'){' '}
        <span className={answer === 'waiting' ? 'text-ink-faint' : 'font-bold'}>{answer === 'waiting' ? '// waiting for you' : `// ${answer}`}</span>
      </StoryChapter>
      <StoryChapter tall title="When something breaks, it says how to fix it." body="The reason and the button, in the same place.">
        job.fail('1 of 3 emails bounced', {'{ retry }'})
      </StoryChapter>
      <StoryChapter title="Finished while they were away?" body="The result stays until someone has seen it and cleared it.">
        job.done('3 reminders sent')
      </StoryChapter>
    </section>
  );
}
