/** The part of the AI SDK's `useChat()` result that `useChatActivity` reads. */
export type ChatLike = {
  status: 'submitted' | 'streaming' | 'ready' | 'error';
  messages: ReadonlyArray<{ role: string; parts: ReadonlyArray<{ type: string }> }>;
  error: Error | undefined;
  stop: () => unknown;
  regenerate: () => unknown;
  addToolApprovalResponse: (response: { id: string; approved: boolean }) => unknown;
};

export type ChatTool = {
  name: string;
  /** What the agent wants to run the tool with. Check its shape before using it. */
  input: unknown;
};

export type ToolPart = ChatTool & {
  state: string;
  approval?: { id: string; isAutomatic: boolean; requestReason?: string };
};

const isObject = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const text = (value: unknown) => (typeof value === 'string' ? value : undefined);

function readTool(part: unknown): ToolPart | undefined {
  if (!isObject(part)) return undefined;
  const type = text(part.type);
  const name = type === 'dynamic-tool' ? text(part.toolName) : type?.startsWith('tool-') ? type.slice(5) : undefined;
  const state = text(part.state);
  if (!name || !state) return undefined;
  const approval = isObject(part.approval) ? part.approval : undefined;
  const id = text(approval?.id);
  return {
    name,
    state,
    input: part.input,
    approval: id ? { id, isAutomatic: approval?.isAutomatic === true, requestReason: text(approval?.requestReason) } : undefined,
  };
}

export const readTools = (parts: readonly unknown[]) => parts.map(readTool).filter((tool) => tool !== undefined);

/** An agent works in steps. Only the latest can still be waiting for something. */
export const latestStep = (parts: ChatLike['messages'][number]['parts']) => parts.slice(parts.map((part) => part.type).lastIndexOf('step-start') + 1);

export const wasCutOff = (parts: readonly unknown[]) =>
  parts.some((part) => isObject(part) && (part.state === 'streaming' || part.state === 'input-streaming' || part.state === 'input-available'));

/** `useChat()` puts the whole body of a failed response in the message, which can be an HTML page or JSON. */
export const readableMessage = (error: Error | undefined) => (/^\s*[<{]/.test(error?.message ?? '') ? undefined : error?.message);

const words = (name: string) =>
  name
    .replace(/([a-z\d])([A-Z])/g, '$1 $2')
    .replace(/[_-]+/g, ' ')
    .toLowerCase();

const sentenceCase = (name: string) => words(name).replace(/^./, (first) => first.toUpperCase());
const show = (value: unknown) => (typeof value === 'string' ? value : (JSON.stringify(value) ?? ''));

export const toolQuestion = (name: string) => `Allow \u201c${words(name)}\u201d?`;

export const inputFacts = (input: unknown) => {
  if (input === undefined) return [];
  if (!isObject(input) || Array.isArray(input)) return [{ label: 'Input', value: show(input) }];
  return Object.entries(input).map(([key, value]) => ({ label: sentenceCase(key), value: show(value) }));
};
