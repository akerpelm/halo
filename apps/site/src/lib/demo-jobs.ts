import { type ActivityJob, activity } from 'halo-ui-react/activity';

const STEP_MS = 150;

export type DemoJobs = ReturnType<typeof createDemoJobs>;

export function createDemoJobs() {
  const jobs = new Set<ActivityJob>();
  const closing = new AbortController();
  let stopped = false;
  const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));

  const start = (title: string) => {
    const job = activity(title);
    jobs.add(job);
    return job;
  };

  async function ramp(job: ActivityJob, from: number, to: number, ms: number, detail: (progress: number) => string) {
    const steps = Math.round(ms / STEP_MS);
    for (let step = 0; step <= steps && !stopped; step += 1) {
      const progress = from + ((to - from) * step) / steps;
      job.progress(progress, detail(progress));
      await wait(STEP_MS);
    }
  }

  return {
    async exportReport() {
      const job = start('Exporting Q4 report');
      await ramp(job, 0.05, 1, 9000, (p) => `${Math.round(p * 1030).toLocaleString('en-US')} of 1,030 rows`);
      job.done('Q4 report ready', { detail: '1,030 rows, 2.4 MB' });
    },
    async sendReminders() {
      const job = start('Writing 3 reminders');
      await ramp(job, 0, 0.4, 2400, () => 'Reading invoices');
      const ok = await job.ask('Send reminders to 3 clients?', {
        facts: [
          { label: 'To', value: 'Northwind Studio, Harbor & Pine, Alder Works' },
          { label: 'Total owed', value: '$4,135' },
        ],
        confirm: 'Send reminders',
        deny: 'Don’t send',
      });
      if (!ok) {
        job.done('Reminders not sent');
        return;
      }
      await ramp(job, 0.4, 1, 2400, (p) => `${Math.min(3, Math.floor((p - 0.4) * 5) + 1)} of 3 emails`);
      job.done('3 reminders sent');
    },
    async syncBank() {
      await activity.run('Syncing with your bank', () => wait(9000), { done: { title: 'Bank synced', detail: '12 new payments' }, signal: closing.signal }).catch(() => undefined);
    },
    async addNote() {
      const job = start('Drafting an invoice');
      await ramp(job, 0, 0.5, 900, () => 'Harbor & Pine');
      const note = await job.askText('Add a note for Harbor & Pine?', { placeholder: 'Thanks for your patience…', suggestions: ['Thank you', 'No note'] });
      if (note === null) return;
      await ramp(job, 0.5, 1, 1200, () => 'Harbor & Pine');
      job.done('Invoice drafted', { detail: note === 'No note' ? undefined : `Note: ${note}` });
    },
    async importClients() {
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
      closing.abort();
      for (const job of jobs) job.dismiss();
      activity.clear();
    },
  };
}
