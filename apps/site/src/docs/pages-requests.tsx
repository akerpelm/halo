import { CodeBlock } from '../components/code-block';
import { Link } from '../components/link';
import { requestFunctions } from './api';
import type { DocPage } from './pages';
import { PropTable } from './prop-table';
import { C, H2, List, P } from './prose';

const link = 'text-ink underline decoration-line underline-offset-4 hover:decoration-ink';

export const requestsPage: DocPage = {
  slug: 'requests',
  title: 'Connect your requests',
  lede: 'How to show work from fetch, axios, TanStack Query, server actions and long server jobs.',
  sections: [
    { id: 'choose', title: 'Which one to use' },
    { id: 'fetch', title: 'fetch' },
    { id: 'axios', title: 'axios' },
    { id: 'tanstack', title: 'TanStack Query' },
    { id: 'xhr', title: 'XMLHttpRequest' },
    { id: 'server-actions', title: 'Server actions' },
    { id: 'polling', title: 'Long jobs on your server' },
    { id: 'reference', title: 'Reference' },
  ],
  body: () => (
    <>
      <H2 id="choose">Which one to use</H2>
      <List
        items={[
          <>
            For one request, wrap it in <C>activity.run()</C>. It works with anything that returns a promise.
          </>,
          <>
            For TanStack Query mutations, connect the client once, then describe each job in the mutation’s <C>meta</C>.
          </>,
          <>
            For work that goes on after the request returns, start it and ask your server how it is going, inside one <C>activity.run()</C>.
          </>,
        ]}
      />
      <P>A percentage appears only when the browser or your server knows the size of the work.</P>
      <H2 id="fetch">fetch</H2>
      <P>
        Pass the response through <C>job.receive()</C>, and read the body from what it returns. It throws on an error status, which <C>fetch()</C> does not do by itself.
      </P>
      <CodeBlock
        label="export-report.ts"
        code={`const report = await activity.run(
  'Exporting Q4 report',
  async (job, signal) => job.receive(await fetch('/api/reports/q4', { signal })).blob(),
  { done: 'Q4 report ready', failed: 'Export stopped' },
);`}
      />
      <P>
        You get a percentage when the server sends a <C>Content-Length</C> and does not compress the response. <C>fetch()</C> does not report uploads, so use axios or{' '}
        <C>XMLHttpRequest</C> for those.
      </P>
      <H2 id="axios">axios</H2>
      <P>
        Pass <C>job.transfer</C> as <C>onUploadProgress</C>, <C>onDownloadProgress</C> or both.
      </P>
      <CodeBlock
        label="upload-photo.ts"
        code={`await activity.run(
  'Uploading photo',
  (job, signal) => axios.post('/api/photos', file, { signal, onUploadProgress: job.transfer }),
  { done: 'Photo uploaded', failed: 'Upload stopped' },
);`}
      />
      <H2 id="tanstack">TanStack Query</H2>
      <P>Connect your client once, where you create it in the browser.</P>
      <CodeBlock
        label="query-client.ts"
        code={`import { QueryClient } from '@tanstack/react-query';
import { connectQueryClient } from 'halo-ui-react/activity';

export const queryClient = new QueryClient();
connectQueryClient(queryClient);`}
      />
      <P>
        Then describe the mutations you want to show. Leave <C>mutationFn</C> as it is.
      </P>
      <CodeBlock
        label="use-export.ts"
        code={`import { useMutation } from '@tanstack/react-query';
import { mutationActivity } from 'halo-ui-react/activity';

export const useExport = () =>
  useMutation({
    mutationFn: exportReport,
    meta: mutationActivity<Report>({
      title: 'Exporting Q4 report',
      done: (report) => ({
        title: 'Q4 report ready',
        action: { label: 'Download', onClick: () => download(report) },
      }),
      failed: 'Export stopped',
    }),
  });`}
      />
      <List
        items={[
          'The job fails only after TanStack Query’s own retries run out. Try again then runs the same mutation with the same variables.',
          <>
            There is no Cancel button and no percentage. If you need either, call <C>activity.run()</C> inside <C>mutationFn</C> and leave <C>meta</C> out. Using both shows two jobs.
          </>,
          'Queries are not connected. They load what is on the page, so show them there.',
        ]}
      />
      <H2 id="xhr">XMLHttpRequest</H2>
      <P>
        <C>job.transfer</C> takes its progress events too.
      </P>
      <CodeBlock
        label="upload.ts"
        code={`const job = activity('Uploading photo', { onCancel: () => request.abort() });

request.upload.onprogress = job.transfer;
request.upload.onload = () => job.progress(undefined, 'Processing');
request.onerror = () => job.fail('Upload stopped');
request.onload = () => {
  if (request.status < 400) job.done('Photo uploaded');
  else job.fail('Upload stopped');
};`}
      />
      <H2 id="server-actions">Server actions</H2>
      <P>
        Wrap the call. Cancel stops waiting, but the action still finishes on the server. Write your own <C>failed</C> text, because Next.js hides server error messages in production.
      </P>
      <CodeBlock
        label="publish-button.tsx"
        code={`'use client';

<button
  onClick={() =>
    activity.run('Publishing site', () => publish(siteId), {
      done: 'Site published',
      failed: 'The site was not published',
    })
  }
>
  Publish
</button>`}
      />
      <H2 id="polling">Long jobs on your server</H2>
      <P>
        When a request only starts the work, keep asking for its state. Here <C>getJson</C> and <C>wait</C> stand for your own helpers.
      </P>
      <CodeBlock
        label="import-clients.ts"
        code={`await activity.run(
  'Importing clients',
  async (job, signal) => {
    const { id } = await getJson('/api/imports', { method: 'POST', body: file, signal });
    for (;;) {
      const state = await getJson(\`/api/imports/\${id}\`, { signal });
      if (state.status === 'failed') throw new Error(state.reason);
      if (state.status === 'finished') return state;
      job.progress(state.rowsDone / state.rowsTotal, state.step);
      await wait(1000, { signal });
    }
  },
  { done: ({ rowsDone }) => \`\${rowsDone} clients imported\`, failed: 'Import stopped' },
);`}
      />
      <P>
        Try again runs the whole function, so this would start a second import. If that is not safe, set <C>retry: false</C>. Cancel stops the polling, not the import. For an AI
        agent, see{' '}
        <Link href="/docs/activity#agents" className={link}>
          Show an AI agent’s work
        </Link>
        .
      </P>
      <H2 id="reference">Reference</H2>
      <PropTable rows={requestFunctions} caption="Functions for connecting requests" nameLabel="Function" />
    </>
  ),
};
