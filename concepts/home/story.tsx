import { type ReactNode, useEffect, useRef, useState } from 'react';
import { ActivityCapsule } from '../../packages/react/src/activity';
import { Glow } from './glow';
import { Install } from './install';
import { type Answer, type Moment, createStoryJob } from './story-job';
import { useInView } from './use-in-view';

const MOMENTS: readonly Moment[] = ['running', 'running', 'ask', 'fail', 'done'];

function Chapter({ title, body, children, tall = false }: { title: string; body: string; children: ReactNode; tall?: boolean }) {
  return (
    <div className="chapter" data-tall={tall || undefined}>
      <div>
        <h2>{title}</h2>
        <p>{body}</p>
      </div>
      <code className="line">{children}</code>
    </div>
  );
}

export function Story({ theme }: { theme: 'light' | 'dark' }) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const [answer, setAnswer] = useState<Answer>('waiting');
  const [progress, setProgress] = useState(0.36);
  const inView = useInView(sectionRef);

  useEffect(() => {
    if (!inView) return;
    const job = createStoryJob(setAnswer, setProgress);
    let frame = 0;
    const read = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;
      const chapters = section.querySelectorAll<HTMLElement>('.chapter');
      const line = window.innerHeight * 0.62;
      const passed = [...chapters].filter((chapter) => chapter.getBoundingClientRect().top < line).length;
      job.show(MOMENTS[Math.max(0, passed - 1)] ?? 'done');
      job.report(0.36 + 0.24 * Math.min(1, Math.max(0, -section.getBoundingClientRect().top / (window.innerHeight * 1.3))));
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
    <section ref={sectionRef} className="story" aria-label="What Halo does">
      <div className="stage" ref={stageRef}>
        <div className="big">
          <Glow hostRef={stageRef} />
          {inView && <ActivityCapsule contained position="top-center" offset={0} theme={theme} spring="gentle" />}
        </div>
      </div>
      <div className="chapter hero">
        <div>
          <h1>Show people what’s still running.</h1>
          <p>Halo is a React component for background work: uploads, exports, AI agents. It stays out of the way until a job needs someone.</p>
        </div>
        <Install />
      </div>
      <Chapter title="Small while things go well." body="One quiet line. The edge fills as the job does.">
        job.<b>progress</b>(<i>{progress.toFixed(2)}</i>)
      </Chapter>
      <Chapter tall title="When it needs an answer, it asks." body="The job waits. Your code gets true or false.">
        const ok = await job.<b>ask</b>(<i>'Send reminders?'</i>) <em data-answer={answer}>{answer === 'waiting' ? '// waiting for you' : `// ${answer}`}</em>
      </Chapter>
      <Chapter tall title="When something breaks, it says how to fix it." body="The reason and the button, in the same place.">
        job.<b>fail</b>(<i>'1 of 3 emails bounced'</i>, {'{ retry }'})
      </Chapter>
      <Chapter title="Finished work waits to be seen." body="The result stays until someone clears it.">
        job.<b>done</b>(<i>'3 reminders sent'</i>)
      </Chapter>
    </section>
  );
}
