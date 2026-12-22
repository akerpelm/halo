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
  lede: 'How to show work from fetch, axios, TanStack Query, server actions and long server jobs. Most requests cannot say how far along they are, and that is fine.',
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
            One request: wrap it in <C>activity.run()</C>. It works with anything that returns a promise.
          </>,
          <>
            Mutations in TanStack Query: connect the client once, then describe each job in the mutation’s <C>meta</C>.
          </>,
          <>
            Work that goes on after the request returns: start it, then ask your server how it is going, inside <C>activity.run()</C>.
          </>,
          'A percentage appears only when the client or the server reports a size. Otherwise the job shows that it is working, and for how long.',
        ]}
      />
      <H2 id="fetch">fetch</H2>
      <P>
        Pass the response through <C>job.receive()</C>. It throws on an error status, which <C>fetch()</C> does not do by itself, and shows how much has arrived when the server sends a{' '}
        <C>Content-Length</C>. Read the body from what it returns.
      </P>
      <CodeBlock
        label="export-report.ts"
        code={`const report = await activity.run(
  'Exporting Q4 report',
  async (job, signal) => {
    const response = await fetch('/api/reports/q4', { signal });
    return job.receive(response).blob();
  },
  { done: 'Q4 report ready', failed: 'Export stopped' },
);`}
      />
      <P>
        Compressed responses show no percentage, because the header counts compressed bytes. <C>fetch()</C> does not report uploads: use axios or <C>XMLHttpRequest</C> for those.
      </P>
      <H2 id="axios">axios</H2>
      <P>
        Hand <C>job.transfer</C> to <C>onUploadProgress</C>, <C>onDownloadProgress</C> or both. Once an upload is fully sent, the job goes back to working while the server finishes.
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
      <P>Connect your client once, where you create it.</P>
      <CodeBlock
        label="query-client.ts"
        code={`import { QueryClient } from '@tanstack/react-query';
import { connectQueryClient } from 'halo-ui-react/activity';

export const queryClient = new QueryClient();
connectQueryClient(queryClient);`}
      />
      <P>
        Then describe the mutations that deserve a place in the capsule. Your <C>mutationFn</C> stays as it is, and mutations without a description are left alone.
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
      <P>
        Try again runs the same mutation with the same variables, so <C>isPending</C> and <C>onSuccess</C> keep working. TanStack Query’s own retries come first: the job fails only
        when those run out. There is no Cancel button, because mutations have no way to stop. For Cancel or a percentage, call <C>activity.run()</C> inside <C>mutationFn</C> instead,
        and leave <C>meta</C> out.
      </P>
      <P>Queries are not connected. They load what is on the page, so show them there.</P>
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
        A server action is a promise in the browser, so wrap the call. Cancel stops waiting for it, but the action still finishes on the server. Word <C>failed</C> yourself: Next.js hides
        the messages of server errors in production.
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
        When a request only starts the work, keep asking for its state inside <C>activity.run()</C>. If your server knows which step or row it is on, pass that along. Here{' '}
        <C>getJson</C> and <C>wait</C> stand for your own helpers.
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
        Try again runs the whole function, so this would start a second import. If that is not safe, set <C>retry: false</C>. For an AI agent, see{' '}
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
