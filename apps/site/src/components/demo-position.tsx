import { ActivityCapsule, type ActivityPosition } from 'halo-ui-react/activity';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { createDemoJobs } from '../lib/demo-jobs';
import { useSettings } from '../lib/settings';
import { useInView } from '../lib/use-in-view';
import { CapsuleGlow } from './capsule-glow';

const SPOTS: ReadonlyArray<{ position: ActivityPosition; name: string; mark: string }> = [
  { position: 'top-left', name: 'Top left', mark: 'top-6 left-6' },
  { position: 'top-center', name: 'Top centre', mark: 'top-6 left-1/2 -translate-x-1/2' },
  { position: 'top-right', name: 'Top right', mark: 'top-6 right-6' },
  { position: 'bottom-left', name: 'Bottom left', mark: 'bottom-6 left-6' },
  { position: 'bottom-center', name: 'Bottom centre', mark: 'bottom-6 left-1/2 -translate-x-1/2' },
  { position: 'bottom-right', name: 'Bottom right', mark: 'bottom-6 right-6' },
];

export function DemoPosition() {
  const { world, theme } = useSettings();
  const stageRef = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState<ActivityPosition>('bottom-center');
  const inView = useInView(stageRef);

  useEffect(() => {
    if (!inView) return;
    const jobs = createDemoJobs();
    void jobs.exportReport();
    return jobs.stop;
  }, [inView]);

  return (
    <div ref={stageRef} className="group/stage relative grid min-h-[480px] place-items-center overflow-hidden rounded-[28px] bg-wall-deep/40 px-4 shadow-[inset_0_0_0_1px_var(--line)]">
      {SPOTS.map(({ position: spot, mark }) => (
        <span key={spot} aria-hidden className={cn('absolute h-[46px] w-[26%] max-w-[220px] rounded-full border border-dashed border-ink/20 group-has-[.halo-activity-spot]/stage:opacity-0', mark)} />
      ))}
      <div className="grid justify-items-center gap-5 text-center">
        <p className="m-0 font-display text-heading font-semibold tracking-[-0.02em]">Drag it, flick it, or pick a spot.</p>
        <div role="group" aria-label="Capsule position" className="grid grid-cols-3 gap-x-2 gap-y-6 rounded-2xl p-2 shadow-[inset_0_0_0_1px_var(--line)]">
          {SPOTS.map(({ position: spot, name }) => (
            <button
              key={spot}
              type="button"
              aria-label={name}
              aria-pressed={spot === position}
              onClick={() => setPosition(spot)}
              className="group grid h-8 w-16 cursor-pointer place-items-center rounded-lg hover:bg-ink/[0.07] pointer-coarse:h-11"
            >
              <span className="h-2.5 w-10 rounded-full bg-ink/30 transition-colors duration-150 group-hover:bg-ink/50 group-aria-pressed:bg-ink" />
            </button>
          ))}
        </div>
        <code className="text-label text-ink-soft">
          position=<span className="code-string">"{position}"</span>
        </code>
      </div>
      {inView && (
        <>
          <CapsuleGlow hostRef={stageRef} />
          <ActivityCapsule contained position={position} onPositionChange={setPosition} world={world} theme={theme} />
        </>
      )}
    </div>
  );
}
