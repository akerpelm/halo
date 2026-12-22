export const chatCode = `import { useChat } from '@ai-sdk/react';
import { lastAssistantMessageIsCompleteWithApprovalResponses } from 'ai';
import { useChatActivity } from 'halo-ui-react/activity';

const chat = useChat({
  sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses,
});

useChatActivity(chat, {
  title: 'Planning the trip',
  step: (tool) => (tool.name === 'searchVenues' ? 'Looking for venues' : undefined),
  done: { title: 'Trip planned', action: { label: 'Read it', onClick: open } },
});`;
