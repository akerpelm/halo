import { useChat } from '@ai-sdk/react';
import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { type ChatTransport, type UIMessage, type UIMessageChunk, lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai';
import { StrictMode } from 'react';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { ActivityCapsule, type ChatActivityOptions, useChatActivity } from '../src/activity';
import { activityStore } from '../src/activity/store/activity-store';

type Reply = { chunks: UIMessageChunk[]; hold?: boolean } | Error;

const said: UIMessageChunk[] = [
  { type: 'start-step' },
  { type: 'text-start', id: 't' },
  { type: 'text-delta', id: 't', delta: 'All set.' },
  { type: 'text-end', id: 't' },
  { type: 'finish-step' },
  { type: 'finish' },
];

const wantsToSend = (id = 'call', isAutomatic = false): UIMessageChunk[] => [
  { type: 'start-step' },
  { type: 'tool-input-available', toolCallId: id, toolName: 'sendEmail', input: { to: 'ana@example.com', copies: 2 } },
  { type: 'tool-approval-request', approvalId: `approve-${id}`, toolCallId: id, isAutomatic },
];

const ended: UIMessageChunk[] = [{ type: 'finish-step' }, { type: 'finish' }];

function setup(replies: Reply[], options?: ChatActivityOptions) {
  const sent: UIMessage[][] = [];
  const transport: ChatTransport<UIMessage> = {
    async sendMessages({ messages, abortSignal }) {
      sent.push(messages);
      const reply = replies[sent.length - 1];
      if (!reply) throw new Error('Unexpected request');
      if (reply instanceof Error) throw reply;
      return new ReadableStream({
        start(controller) {
          for (const chunk of reply.chunks) controller.enqueue(chunk);
          if (reply.hold) abortSignal?.addEventListener('abort', () => controller.error(new DOMException('Stopped', 'AbortError')));
          else controller.close();
        },
      });
    },
    reconnectToStream: async () => null,
  };
  let chat: ReturnType<typeof useChat> | undefined;
  function App() {
    chat = useChat({ transport, sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses });
    useChatActivity(chat, options);
    return <ActivityCapsule />;
  }
  const view = render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
  const current = () => {
    if (!chat) throw new Error('Not mounted');
    return chat;
  };
  return { ...view, sent, chat: current, send: () => act(async () => void current().sendMessage({ text: 'Go' })) };
}

const jobs = () => activityStore.getSnapshot();
const decision = (messages: UIMessage[] | undefined) =>
  messages?.at(-1)?.parts.flatMap((part) => ('approval' in part && part.approval && 'approved' in part.approval ? [part.approval.approved] : []));

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
    unobserve() {}
  };
  window.matchMedia = (query: string) =>
    ({ matches: true, media: query, addEventListener() {}, removeEventListener() {} }) as unknown as MediaQueryList;
});

afterEach(() => {
  cleanup();
  act(() => {
    for (const { id } of jobs()) activityStore.remove(id);
  });
});

describe('useChatActivity() with the AI SDK', () => {
  it('shows nothing until a message is sent, then one job from start to finish', async () => {
    const { send } = setup([{ chunks: [{ type: 'start' }, ...said] }], { done: { title: 'Trip planned' } });
    expect(jobs()).toHaveLength(0);
    await send();
    await waitFor(() => expect(jobs()).toMatchObject([{ status: 'done', title: 'Trip planned' }]));
  });

  it('shows exactly what is being approved, favours neither answer, and carries on in the same job', async () => {
    const { send, sent } = setup([
      { chunks: [{ type: 'start' }, ...wantsToSend(), ...ended] },
      { chunks: [{ type: 'start' }, { type: 'tool-output-available', toolCallId: 'call', output: 'sent' }, ...said] },
    ]);
    await send();
    const allow = await screen.findByRole('button', { name: 'Allow' });
    expect(screen.getByText('Allow \u201csend email\u201d?')).toBeTruthy();
    expect(screen.getAllByRole('term').map((term) => [term.textContent, term.nextSibling?.textContent])).toEqual([
      ['To', 'ana@example.com'],
      ['Copies', '2'],
    ]);
    expect(document.querySelector('.halo-activity-button[data-primary]')).toBeNull();
    const id = jobs()[0]?.id;
    await act(async () => void fireEvent.click(allow));
    await waitFor(() => expect(jobs()).toMatchObject([{ id, status: 'done' }]));
    expect(decision(sent[1])).toEqual([true]);
  });

  it('passes on a no', async () => {
    const { send, sent } = setup([
      { chunks: [{ type: 'start' }, ...wantsToSend(), ...ended] },
      { chunks: [{ type: 'start' }, { type: 'tool-output-denied', toolCallId: 'call' }, ...said] },
    ]);
    await send();
    const deny = await screen.findByRole('button', { name: 'Don\u2019t allow' });
    await act(async () => void fireEvent.click(deny));
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(decision(sent[1])).toEqual([false]);
  });

  it('never answers for someone when the job goes away', async () => {
    const { send, sent, chat, unmount } = setup([{ chunks: [{ type: 'start' }, ...wantsToSend(), ...ended] }]);
    await send();
    await screen.findByRole('button', { name: 'Allow' });
    await act(async () => activityStore.cancel(jobs()[0]?.id ?? -1));
    expect(jobs()).toHaveLength(0);
    expect(decision(chat().messages)).toEqual([]);
    await act(async () => unmount());
    expect(sent).toHaveLength(1);
  });

  it('takes the question back when it is answered in the chat instead', async () => {
    const { send, sent, chat } = setup([
      { chunks: [{ type: 'start' }, ...wantsToSend(), ...ended] },
      { chunks: [{ type: 'start' }, ...said], hold: true },
    ]);
    await send();
    await screen.findByRole('button', { name: 'Allow' });
    await act(async () => void chat().addToolApprovalResponse({ id: 'approve-call', approved: true }));
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(screen.queryByRole('button', { name: 'Allow' })).toBeNull();
    expect(jobs()).toMatchObject([{ status: 'running' }]);
    expect(decision(sent[1])).toEqual([true]);
  });

  it('asks about several tools one at a time, and does not ask about automatic approvals', async () => {
    const { send, sent, chat } = setup(
      [
        { chunks: [{ type: 'start' }, ...wantsToSend('auto', true), ...wantsToSend('a').slice(1), ...wantsToSend('b').slice(1), { type: 'tool-output-available', toolCallId: 'auto', output: 1 }, ...ended] },
        { chunks: [{ type: 'start' }, ...said] },
      ],
      { approval: ({ name }) => ({ question: `Run ${name}?`, confirm: 'Run' }) },
    );
    await send();
    for (const left of [2, 1]) {
      const run = await screen.findByRole('button', { name: 'Run' });
      expect(decision(chat().messages)).toHaveLength(2 - left);
      await act(async () => void fireEvent.click(run));
    }
    await waitFor(() => expect(sent).toHaveLength(2));
    expect(decision(sent[1])).toEqual([true, true]);
  });

  it('keeps quiet while an automatic approval is being checked', async () => {
    const { send, chat } = setup([{ chunks: [{ type: 'start' }, ...wantsToSend('auto', true)], hold: true }]);
    await send();
    await waitFor(() => expect(chat().messages.at(-1)?.parts.at(-1)).toMatchObject({ state: 'approval-requested' }));
    expect(jobs()).toMatchObject([{ status: 'running' }]);
    expect(screen.queryByRole('button', { name: 'Allow' })).toBeNull();
  });

  it('names the job after the running tool, and cancelling stops the agent', async () => {
    const { send, chat } = setup([{ chunks: [{ type: 'start' }, ...wantsToSend().slice(0, 2)], hold: true }], {
      title: 'Planning',
      step: ({ name }) => (name === 'sendEmail' ? 'Writing the email' : undefined),
    });
    await send();
    await waitFor(() => expect(jobs()).toMatchObject([{ status: 'running', title: 'Writing the email' }]));
    await act(async () => activityStore.cancel(jobs()[0]?.id ?? -1));
    await waitFor(() => expect(chat().status).toBe('ready'));
    expect(jobs()).toHaveLength(0);
  });

  it('does not call it finished when the chat was stopped part way', async () => {
    const { send, chat } = setup([{ chunks: [{ type: 'start' }, ...said.slice(0, 3)], hold: true }]);
    await send();
    await waitFor(() => expect(jobs()).toHaveLength(1));
    await waitFor(() => expect(chat().status).toBe('streaming'));
    await act(async () => void chat().stop());
    await waitFor(() => expect(jobs()).toHaveLength(0));
  });

  it.each(['<!DOCTYPE html><html><body>500</body></html>', '{"error":"Internal"}'])('does not show a raw response body: %s', async (body) => {
    const { send } = setup([new Error(body)]);
    await send();
    expect(await screen.findByText('Something went wrong')).toBeTruthy();
    expect(screen.queryByText(body)).toBeNull();
  });

  it('offers a retry when the request fails, and finishes in the same job', async () => {
    const { send, sent } = setup([new Error('No connection'), { chunks: [{ type: 'start' }, ...said] }]);
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    await send();
    const retry = await screen.findByRole('button', { name: 'Try again' });
    expect(screen.getByText('No connection')).toBeTruthy();
    const id = jobs()[0]?.id;
    await act(async () => void fireEvent.click(retry));
    await waitFor(() => expect(jobs()).toMatchObject([{ id, status: 'done' }]));
    expect(sent).toHaveLength(2);
    quiet.mockRestore();
  });
});
