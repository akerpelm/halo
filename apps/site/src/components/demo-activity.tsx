import { ActivityCapsule } from 'halo-ui-react/activity';
import { useEffect, useRef, useState } from 'react';
import { cn } from '../lib/cn';
import { type DemoJobs, createDemoJobs } from '../lib/demo-jobs';
import { useSettings } from '../lib/settings';
import { useInView } from '../lib/use-in-view';
import { Button } from './button';
import { CapsuleGlow } from './capsule-glow';

const TABS = {
  Invoices: [
    ['Northwind Studio', 'Due Friday', '$1,200'],
    ['Harbor & Pine', '8 days late', '$860'],
    ['Lumen Labs', 'Paid', '$4,350'],
    ['Okafor Design', '3 days late', '$2,075'],
  ],
  Clients: [
    ['Northwind Studio', 'Client since March', '6 invoices'],
    ['Harbor & Pine', 'Client since June', '2 invoices'],
    ['Lumen Labs', 'Client since January', '11 invoices'],
    ['Okafor Design', 'Client since August', '4 invoices'],
  ],
  Reports: [
    ['Q3 report', 'Exported October 2', '2.1 MB'],
    ['Q2 report', 'Exported July 1', '1.9 MB'],
    ['Q1 report', 'Exported April 3', '1.6 MB'],
  ],
} as const;

type Tab = keyof typeof TABS;
const tabNames = ['Invoices', 'Clients', 'Reports'] as const satisfies readonly Tab[];

export function DemoActivity({ autoStart = false }: { autoStart?: boolean }) {
  const { world, theme } = useSettings();
  const appRef = useRef<HTMLDivElement>(null);
  const jobs = useRef<DemoJobs | null>(null);
  const [tab, setTab] = useState<Tab>('Invoices');
  const inView = useInView(appRef);

  useEffect(() => {
    if (!inView) return;
    const started = createDemoJobs();
    jobs.current = started;
    if (autoStart) void started.exportReport();
    return started.stop;
  }, [inView, autoStart]);

  return (
    <div ref={appRef} className="relative min-h-[620px] overflow-hidden rounded-[28px] bg-wall-deep/40 shadow-[inset_0_0_0_1px_var(--line)] sm:min-h-[540px]">
      <div className="flex flex-wrap justify-between gap-3 px-4 py-5 sm:px-7">
        <div role="group" aria-label="Page" className="flex flex-wrap gap-1.5">
          {tabNames.map((name) => (
            <Button key={name} aria-pressed={name === tab} className={cn(name !== tab && 'bg-transparent text-ink-soft dark:bg-transparent')} onClick={() => setTab(name)}>
              {name}
            </Button>
          ))}
        </div>
        <div role="group" aria-label="Start a job" className="flex flex-wrap gap-1.5">
          <Button onClick={() => void jobs.current?.exportReport()}>Export Q4</Button>
          <Button onClick={() => void jobs.current?.importClients()}>Import clients</Button>
          <Button onClick={() => void jobs.current?.sendReminders()}>Send reminders</Button>
          <Button onClick={() => void jobs.current?.syncBank()}>Sync bank</Button>
        </div>
      </div>
      <ul aria-label={tab} className="m-0 list-none px-4 py-0 sm:px-7">
        {TABS[tab].map(([name, note, value]) => (
          <li key={name} className="grid grid-cols-[1fr_auto] gap-x-4 border-t border-line py-4 sm:grid-cols-[1.4fr_1fr_auto]">
            <span className="font-medium">{name}</span>
            <span className="text-ink-soft max-sm:row-start-2">{note}</span>
            <span className="tabular-nums">{value}</span>
          </li>
        ))}
      </ul>
      {inView && (
        <>
          <CapsuleGlow hostRef={appRef} />
          <ActivityCapsule contained world={world} theme={theme} />
        </>
      )}
    </div>
  );
}
