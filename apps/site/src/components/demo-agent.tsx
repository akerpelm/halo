import { ActivityCapsule } from 'halo-ui-react/activity';
import { useEffect, useRef, useState } from 'react';
import { type AgentPlan, type AgentStep, createAgentJob } from '../lib/agent-job';
import { useSettings } from '../lib/settings';
import { useInView } from '../lib/use-in-view';
import { Button } from './button';
import { CapsuleGlow } from './capsule-glow';

const PLANS: Record<AgentPlan, string> = {
  'May 12': 'Sala Norte on May 12, €640 for the day. It seats 14, has a projector, and opens onto a courtyard. Lunch is not included, so book a table for 13:00.',
  'May 19': 'Sala Norte on May 19, €820 for the day with lunch. It seats 14, has a projector, and opens onto a courtyard.',
};

export function DemoAgent() {
  const { world, theme } = useSettings();
  const stageRef = useRef<HTMLDivElement>(null);
  const planRef = useRef<HTMLParagraphElement>(null);
  const [visit, setVisit] = useState(0);
  const [steps, setSteps] = useState<readonly AgentStep[]>([]);
  const [plan, setPlan] = useState<{ day: AgentPlan; note: string } | null>(null);
  const [working, setWorking] = useState(false);
  const inView = useInView(stageRef);

  useEffect(() => {
    if (!inView) return;
    setSteps([]);
    setPlan(null);
    setWorking(true);
    const agent = createAgentJob({
      onStep: (step) => setSteps((seen) => [...seen, step]),
      onPlan: (day, note) => setPlan({ day, note }),
      onRead: () => planRef.current?.focus(),
      onEnd: () => setWorking(false),
    });
    void agent.run();
    return agent.stop;
  }, [inView, visit]);

  return (
    <div ref={stageRef} className="relative min-h-[660px] overflow-hidden rounded-[28px] bg-wall-deep/40 px-4 py-5 shadow-[inset_0_0_0_1px_var(--line)] sm:min-h-[620px] sm:px-7 sm:py-6">
      <div className="flex items-center justify-between gap-3">
        <p className="m-0 text-label font-medium text-ink-soft">Your app, with an agent in it</p>
        <Button size="sm" disabled={working} onClick={() => setVisit((count) => count + 1)}>
          Run it again
        </Button>
      </div>
      <p className="mt-6 mr-0 mb-0 ml-auto w-fit max-w-[34ch] rounded-[20px] rounded-br-md bg-ink/[0.08] px-4 py-3 text-body leading-[1.45]">Find a venue in Lisbon for a 12-person team day in May.</p>
      <ul aria-label="What the agent did" className="m-0 mt-6 grid list-none gap-2.5 p-0 text-ui text-ink-soft">
        {steps.map((step) => (
          <li key={step.id} className="flex items-center gap-2.5">
            <svg aria-hidden width="14" height="14" viewBox="0 0 16 16" fill="none" className="flex-none text-ink-faint">
              <path d="m3.5 8.5 3 3 6-7" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            {step.text}
          </li>
        ))}
      </ul>
      {plan && (
        <p ref={planRef} tabIndex={-1} className="mt-5 mb-0 max-w-[52ch] rounded-lg text-body leading-[1.55] break-words">
          {PLANS[plan.day]}
          {plan.note && ` Your note for the venue: “${plan.note}”.`}
        </p>
      )}
      {inView && (
        <>
          <CapsuleGlow hostRef={stageRef} />
          <ActivityCapsule contained world={world} theme={theme} />
        </>
      )}
    </div>
  );
}
