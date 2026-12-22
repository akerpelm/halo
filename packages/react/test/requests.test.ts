// @vitest-environment node
/// <reference types="node" />

import { type Server, createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { MutationObserver, QueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { activity, connectQueryClient, mutationActivity } from '../src/activity';
import { transferred } from '../src/activity/requests/transfer';
import { activityStore } from '../src/activity/store/activity-store';

const PART = 'x'.repeat(20_000);
let server: Server;
let base = '';

beforeAll(async () => {
  server = createServer(async (request, response) => {
    for await (const _ of request);
    if (request.url === '/broken') return response.writeHead(500).end('no');
    if (request.url === '/empty') return response.writeHead(204).end();
    if (request.url === '/slow') return undefined;
    if (request.url === '/sized') response.setHeader('content-length', PART.length * 4);
    for (let part = 0; part < 4; part += 1) {
      response.write(PART);
      await new Promise((resolve) => setTimeout(resolve, 15));
    }
    return response.end();
  });
  await new Promise<void>((resolve) => server.listen(0, resolve));
  base = `http://localhost:${(server.address() as AddressInfo).port}`;
});
afterAll(() => {
  server.closeAllConnections();
  server.close();
});

const jobs = () => activityStore.getSnapshot();
let seen: Array<number | undefined> = [];
const unsubscribe = activityStore.subscribe(() => {
  const job = jobs()[0];
  if (job?.status === 'running') seen.push(job.progress);
});
afterAll(unsubscribe);
afterEach(() => {
  for (const job of jobs()) activityStore.remove(job.id);
  seen = [];
});

describe('job.receive() with fetch', () => {
  const load = (path: string, retry = false) =>
    activity.run('Loading', async (job, signal) => job.receive(await fetch(base + path, { signal })).text(), { done: 'Loaded', failed: (error) => String(error), retry });

  it('shows how much has arrived, and hands over the whole body', async () => {
    await expect(load('/sized')).resolves.toHaveLength(PART.length * 4);
    const amounts = seen.filter((value) => value !== undefined);
    expect(amounts.length).toBeGreaterThan(1);
    expect(amounts).toEqual([...amounts].sort((a, b) => a - b));
    expect(amounts.at(-1)).toBe(1);
  });

  it('claims no amount when the server does not send a size', async () => {
    await expect(load('/unsized')).resolves.toHaveLength(PART.length * 4);
    expect(seen.every((value) => value === undefined)).toBe(true);
  });

  it('takes a response with no body', async () => {
    await expect(load('/empty')).resolves.toBe('');
  });

  it('fails the job on an error status, with the response as the cause', async () => {
    await expect(load('/broken')).rejects.toMatchObject({ message: 'Request failed with status 500', cause: { status: 500 } });
    expect(jobs()[0]?.status).toBe('failed');
  });

  it('aborts the request when the job is cancelled', async () => {
    const result = load('/slow');
    activityStore.cancel(jobs()[0]?.id ?? 0);
    await expect(result).rejects.toMatchObject({ name: 'AbortError' });
    expect(jobs()).toHaveLength(0);
  });

  it('does not trust the size of a compressed body', async () => {
    const job = activity('Loading');
    const response = new Response('hello', { headers: { 'content-length': '2', 'content-encoding': 'gzip' } });
    expect(job.receive(response)).toBe(response);
  });
});

describe('job.transfer()', () => {
  it('takes axios progress events as they are, both ways', async () => {
    const size = await activity.run(
      'Uploading',
      async (job, signal) => {
        const { data } = await axios.post<string>(`${base}/sized`, PART, { signal, onUploadProgress: job.transfer, onDownloadProgress: job.transfer });
        return data.length;
      },
      { done: 'Uploaded' },
    );
    expect(size).toBe(PART.length * 4);
    expect(seen.some((value) => value !== undefined && value > 0)).toBe(true);
  });

  it('fails the job when axios rejects', async () => {
    await expect(activity.run('Uploading', (_, signal) => axios.post(`${base}/broken`, null, { signal }), { done: 'Uploaded', retry: false })).rejects.toThrow('500');
    expect(jobs()[0]?.status).toBe('failed');
  });

  it.each([
    ['part of it', { loaded: 1, total: 4 }, 0.25],
    ['no total', { loaded: 1 }, undefined],
    ['a total of zero, as XMLHttpRequest reports an unknown size', { loaded: 1, total: 0 }, undefined],
    ['more than the total', { loaded: 5, total: 4 }, undefined],
    ['a finished download', { loaded: 4, total: 4 }, 1],
    ['a finished upload the server is still working on', { loaded: 4, total: 4, upload: true }, undefined],
  ])('reads %s', (_, event, expected) => {
    expect(transferred(event)).toBe(expected);
  });

  it('updates once per whole percent', () => {
    const job = activity('Uploading');
    const changed = vi.fn();
    const stop = activityStore.subscribe(changed);
    for (let loaded = 1; loaded < 1000; loaded += 1) job.transfer({ loaded, total: 1000 });
    stop();
    expect(changed).toHaveBeenCalledTimes(100);
  });
});

describe('connectQueryClient()', () => {
  const setup = () => {
    const client = new QueryClient();
    const disconnect = connectQueryClient(client);
    return { client, disconnect };
  };

  it('shows a described mutation from start to finish, and leaves others alone', async () => {
    const { client } = setup();
    const meta = mutationActivity<number, string>({ title: (name) => `Exporting ${name}`, done: (rows) => `${rows} rows` });
    const running = new MutationObserver(client, { mutationFn: async (_: string) => 42, meta }).mutate('Q4');
    await vi.waitFor(() => expect(jobs()[0]).toMatchObject({ status: 'running', title: 'Exporting Q4' }));
    await running;
    expect(jobs()).toHaveLength(1);
    expect(jobs()[0]).toMatchObject({ status: 'done', title: '42 rows' });
    await new MutationObserver(client, { mutationFn: async () => 1 }).mutate();
    expect(jobs()).toHaveLength(1);
  });

  it('retries the same mutation with what it was first called with', async () => {
    const { client } = setup();
    const onSuccess = vi.fn();
    const mutationFn = vi.fn(async (name: string) => {
      if (mutationFn.mock.calls.length === 1) throw new Error('offline');
      return name;
    });
    const observer = new MutationObserver(client, { mutationFn, onSuccess, meta: mutationActivity({ title: 'Exporting', done: 'Ready', failed: 'Export stopped' }) });
    const updates = vi.fn();
    observer.subscribe(({ status }) => updates(status));
    await expect(observer.mutate('Q4')).rejects.toThrow('offline');
    expect(jobs()[0]).toMatchObject({ status: 'failed', title: 'Export stopped' });
    activityStore.retry(jobs()[0]?.id ?? 0);
    await vi.waitFor(() => expect(jobs()[0]).toMatchObject({ status: 'done', title: 'Ready' }));
    expect(mutationFn.mock.calls.map(([name]) => name)).toEqual(['Q4', 'Q4']);
    expect(onSuccess).toHaveBeenCalledOnce();
    expect(updates.mock.calls.at(-1)).toEqual(['success']);
    expect(jobs()).toHaveLength(1);
  });

  it('offers no retry when told not to, and stops listening once disconnected', async () => {
    const { client, disconnect } = setup();
    const broken = { mutationFn: () => Promise.reject(new Error('declined')), meta: mutationActivity({ title: 'Paying', done: 'Paid', retry: false }) };
    await expect(new MutationObserver(client, broken).mutate()).rejects.toThrow('declined');
    expect(jobs()[0]).toMatchObject({ status: 'failed', retry: undefined });
    disconnect();
    await expect(new MutationObserver(client, broken).mutate()).rejects.toThrow('declined');
    expect(jobs()).toHaveLength(1);
  });
});
