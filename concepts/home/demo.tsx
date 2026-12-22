import { useEffect, useRef, useState } from 'react';
import { ActivityCapsule, type ActivityJob, activity } from '../../packages/react/src/activity';
import { Glow } from './glow';
import { useInView } from './use-in-view';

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

function createRunner() {
  const jobs = new Set<ActivityJob>();
  let stopped = false;
  const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

  async function ramp(job: ActivityJob, from: number, to: number, ms: number, detail: (progress: number) => string) {
    const steps = Math.round(ms / 150);
    for (let step = 0; step <= steps && !stopped; step += 1) {
      const progress = from + ((to - from) * step) / steps;
      job.progress(progress, detail(progress));
      await wait(150);
    }
  }

  const start = (title: string) => {
    const job = activity(title);
    jobs.add(job);
    return job;
  };

  return {
    async export() {
      const job = start('Exporting Q4 report');
      await ramp(job, 0.05, 1, 9000, (p) => `${Math.round(p * 1030).toLocaleString('en-US')} of 1,030 rows`);
      job.done('Q4 report ready', { detail: '1,030 rows, 2.4 MB' });
    },
    async remind() {
      const job = start('Writing 3 reminders');
      await ramp(job, 0, 0.4, 2400, () => 'Reading invoices');
      const ok = await job.ask('Send reminders to 3 clients?', { detail: 'They owe $4,135 between them.', confirm: 'Send reminders', deny: 'Don’t send' });
      if (!ok) return job.done('Reminders not sent');
      await ramp(job, 0.4, 1, 2400, (p) => `${Math.min(3, Math.floor((p - 0.4) * 5) + 1)} of 3 emails`);
      job.done('3 reminders sent');
    },
    async import() {
      const job = start('Importing clients');
      const row = (p: number) => `Row ${Math.round(p * 340)} of 340`;
      await ramp(job, 0, 0.63, 4500, row);
      const finish = async () => {
        await ramp(job, 0.63, 1, 2400, row);
        job.done('339 clients imported', { detail: 'Row 214 was skipped.' });
      };
      job.fail('Import stopped at row 214', { detail: 'That row has no email address.', retryLabel: 'Skip row 214', retry: finish });
    },
    stop() {
      stopped = true;
      for (const job of jobs) job.dismiss();
    },
  };
}

export function Demo({ theme }: { theme: 'light' | 'dark' }) {
  const sectionRef = useRef<HTMLElement>(null);
  const appRef = useRef<HTMLDivElement>(null);
  const runner = useRef<ReturnType<typeof createRunner>>(undefined);
  const [tab, setTab] = useState<Tab>('Invoices');
  const inView = useInView(sectionRef);

  useEffect(() => {
    if (!inView) return;
    runner.current = createRunner();
    void runner.current.export();
    return () => runner.current?.stop();
  }, [inView]);

  return (
    <section ref={sectionRef} className="demo" aria-labelledby="demo-heading">
      <div className="split">
        <h2 id="demo-heading">Several jobs, one place.</h2>
        <p>Each job gets its own section of the edge. Start all three, then switch tabs: they keep going.</p>
      </div>
      <div className="app" ref={appRef}>
        <div className="app-bar">
          <div className="tabs">
            {(Object.keys(TABS) as Tab[]).map((name) => (
              <button key={name} type="button" aria-pressed={name === tab} onClick={() => setTab(name)}>
                {name}
              </button>
            ))}
          </div>
          <div className="actions">
            <button type="button" onClick={() => void runner.current?.export()}>
              Export Q4
            </button>
            <button type="button" onClick={() => void runner.current?.import()}>
              Import clients
            </button>
            <button type="button" onClick={() => void runner.current?.remind()}>
              Send reminders
            </button>
          </div>
        </div>
        <ul>
          {TABS[tab].map(([name, note, value]) => (
            <li key={name}>
              <strong>{name}</strong>
              <span>{note}</span>
              <span>{value}</span>
            </li>
          ))}
        </ul>
        <div className="dock">
          <Glow hostRef={appRef} />
          {inView && <ActivityCapsule contained offset={24} theme={theme} />}
        </div>
      </div>
      <p className="small">A made-up invoicing app with simulated jobs, running the real component.</p>
    </section>
  );
}
