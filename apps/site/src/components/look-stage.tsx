import type { HaloWorldName } from 'halo-ui-react';
import { ActivityCapsule } from 'halo-ui-react/activity';
import { type ReactNode, useEffect, useRef } from 'react';
import { type LookConfig, lookProps } from '../lib/activity-look';
import { cn } from '../lib/cn';
import { type DemoJobs, createDemoJobs } from '../lib/demo-jobs';
import { useSettings } from '../lib/settings';
import { useInView } from '../lib/use-in-view';
import { themeFor } from '../lib/worlds';
import { Button } from './button';
import { CapsuleGlow } from './capsule-glow';

type LookStageProps = { look: LookConfig; world: HaloWorldName; label: string; className?: string; children?: ReactNode };

export function LookStage({ look, world, label, className, children }: LookStageProps) {
  const { theme } = useSettings();
  const stageRef = useRef<HTMLDivElement>(null);
  const jobs = useRef<DemoJobs | null>(null);
  const inView = useInView(stageRef);

  useEffect(() => {
    if (!inView) return;
    const started = createDemoJobs();
    jobs.current = started;
    void started.exportReport();
    return started.stop;
  }, [inView]);

  return (
    <div ref={stageRef} role="region" aria-label={label} className={cn('relative overflow-hidden rounded-[28px] bg-wall-deep/40 shadow-[inset_0_0_0_1px_var(--line)]', className)}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-4 sm:p-6">
        {children}
        <div role="group" aria-label="Try the look" className="flex flex-wrap gap-1.5">
          <Button size="sm" onClick={() => void jobs.current?.exportReport()}>
            Export
          </Button>
          <Button size="sm" onClick={() => void jobs.current?.sendReminders()}>
            Ask
          </Button>
          <Button size="sm" onClick={() => void jobs.current?.addNote()}>
            Ask for text
          </Button>
        </div>
      </div>
      {inView && (
        <>
          <CapsuleGlow hostRef={stageRef} />
          <ActivityCapsule contained world={world} theme={themeFor(world, theme)} {...lookProps(look)} />
        </>
      )}
    </div>
  );
}
