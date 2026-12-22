import { useEffect, useState } from 'react';
import { type ChatActivityOptions, createChatActivity } from './chat-activity';
import type { ChatLike } from './chat-types';

/**
 * Show an AI SDK chat in the capsule: what the agent is doing, each tool that needs approval, and how it ended.
 * Pass the result of `useChat()`, and set its `sendAutomaticallyWhen` so the agent carries on after an answer.
 *
 * @example
 * const chat = useChat({ sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses });
 * useChatActivity(chat, { title: 'Planning the trip' });
 */
export function useChatActivity(chat: ChatLike, options: ChatActivityOptions = {}) {
  const [controller] = useState(createChatActivity);
  useEffect(() => controller.sync(chat, options));
  useEffect(() => controller.stop, [controller]);
}
