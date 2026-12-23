import { type ActivityJob, type AskOptions, type DoneOptions, activity } from '../store/activity';
import { type ChatLike, type ChatTool, type ToolPart, inputFacts, latestStep, readTools, readableMessage, toolQuestion, wasCutOff } from './chat-types';

export type ChatActivityOptions = {
  /** What the job is called while the agent works. Defaults to "Working on it". */
  title?: string;
  /** Name the job after the tool that is running, in plain words. */
  step?: (tool: ChatTool) => string | undefined;
  /** Word an approval. By default it names the tool and lists everything the agent wants to run it with. */
  approval?: (tool: ChatTool) => { question: string } & Omit<AskOptions, 'signal'>;
  /** What the finished job says. Defaults to "Finished". */
  done?: { title: string } & DoneOptions;
  /** What a failed job says. Defaults to "Something went wrong". The error's message goes below it, unless it is HTML or JSON. */
  failed?: string;
};

const DEFAULT_TITLE = 'Working on it';

export function createChatActivity() {
  let job: ActivityJob | undefined;
  let title = '';
  let failed = false;
  let cancelled = false;
  let latest: ChatLike | undefined;
  let seenError: Error | undefined;
  let asking: { id: string; controller: AbortController } | undefined;
  const settled = new Set<string>();

  const forget = () => {
    job = undefined;
    failed = false;
    asking = undefined;
  };

  const cancel = () => {
    cancelled = true;
    if (asking) settled.add(asking.id);
    forget();
    void latest?.stop();
  };

  const open = (next: string) => {
    if (failed) {
      job?.dismiss();
      forget();
    }
    if (!job) job = activity(next, { onCancel: cancel });
    else if (next !== title) job.update(next);
    title = next;
    return job;
  };

  const withdraw = () => {
    const question = asking;
    asking = undefined;
    question?.controller.abort();
  };

  const ask = async (current: ActivityJob, tool: ToolPart, id: string, options: ChatActivityOptions) => {
    if (asking?.id === id) return;
    withdraw();
    const mine = { id, controller: new AbortController() };
    asking = mine;
    const { question, ...rest } = options.approval?.(tool) ?? { question: toolQuestion(tool.name), facts: inputFacts(tool.input), confirm: 'Allow', deny: 'Don\u2019t allow' };
    const approved = await current.ask(question, { detail: tool.approval?.requestReason, emphasis: 'none', ...rest, signal: mine.controller.signal });
    if (asking !== mine) return;
    asking = undefined;
    settled.add(id);
    void latest?.addToolApprovalResponse({ id, approved });
  };

  const fail = (error: Error | undefined, options: ChatActivityOptions) => {
    if (error === seenError) return;
    const current = open(options.title ?? DEFAULT_TITLE);
    seenError = error;
    withdraw();
    failed = true;
    current.fail(options.failed ?? 'Something went wrong', {
      detail: readableMessage(error),
      retry: () => {
        failed = false;
        void latest?.regenerate();
      },
    });
  };

  return {
    sync(chat: ChatLike, options: ChatActivityOptions) {
      if (!latest) seenError = chat.error;
      latest = chat;
      const last = chat.messages.at(-1);
      const parts = last?.role === 'assistant' ? latestStep(last.parts) : [];
      const tools = readTools(parts);
      const busy = chat.status === 'submitted' || chat.status === 'streaming';
      if (cancelled && busy) return;
      cancelled = false;

      if (chat.status === 'error') return fail(chat.error, options);

      const pending = tools.find(({ state, approval }) => state === 'approval-requested' && approval && !approval.isAutomatic && !settled.has(approval.id));
      if (busy || pending) {
        const running = tools.filter(({ state }) => state === 'input-available' || state === 'approval-responded').at(-1);
        const current = open((running && options.step?.(running)) || options.title || DEFAULT_TITLE);
        if (pending?.approval) void ask(current, pending, pending.approval.id, options);
        else withdraw();
        return;
      }

      withdraw();
      if (!job || failed || tools.some(({ state }) => state === 'approval-requested' || state === 'approval-responded')) return;
      const { title: result, ...rest } = options.done ?? { title: 'Finished' };
      if (parts.length === 0 || wasCutOff(parts)) job.dismiss();
      else job.done(result, rest);
      forget();
    },
    stop() {
      const open = job;
      forget();
      open?.dismiss();
    },
  };
}
