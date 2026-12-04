/**
 * LAYER    features/<name>/api  (transport)
 * ROLE     In-app assistant (et-be docs/features/assistant.md): status and one chat answer. The client keeps
 *          the conversation and sends it with every question (the server stores nothing).
 */
import { apiClient } from '@/shared/lib/apiClient';

export interface IAssistantMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface IAssistantLink {
  type: 'spot';
  spotId: string;
  label: string;
}

export interface IAssistantAnswer {
  reply: string;
  links: IAssistantLink[];
  refused: boolean;
  signedIn: boolean;
}

/** Server limits (assistantSchemas.ts): 12 messages, 500 characters per user message. */
export const ASSISTANT_LIMITS = { messages: 12, userChars: 500 } as const;

export const assistantApi = {
  async status(): Promise<{ enabled: boolean }> {
    const { data } = await apiClient.get<{ enabled: boolean }>('/v1/assistant');
    return data;
  },

  async ask(messages: IAssistantMessage[], language: 'en' | 'fr'): Promise<IAssistantAnswer> {
    const { data } = await apiClient.post<IAssistantAnswer>('/v1/assistant/chat', { messages, language });
    return data;
  },
};
