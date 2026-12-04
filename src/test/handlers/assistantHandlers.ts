/**
 * TEST     MSW handlers for the in-app assistant (et-be docs/features/assistant.md). `assistantDb` scripts the
 *          status and the next answers; every chat request body is recorded so tests can assert the context sent.
 */
import { http, HttpResponse } from 'msw';
import type { IAssistantAnswer, IAssistantMessage } from '@/features/assistant/api/assistantApi';

export const assistantDb: { enabled: boolean; answers: (IAssistantAnswer | { status: number; code: string })[]; requests: { messages: IAssistantMessage[]; language: string }[] } = {
  enabled: true,
  answers: [],
  requests: [],
};

export function resetAssistantDb(): void {
  assistantDb.enabled = true;
  assistantDb.answers = [];
  assistantDb.requests = [];
}

export const assistantHandlers = [
  http.get('/api/v1/assistant', () => HttpResponse.json({ enabled: assistantDb.enabled })),
  http.post('/api/v1/assistant/chat', async ({ request }) => {
    assistantDb.requests.push((await request.json()) as { messages: IAssistantMessage[]; language: string });
    const next = assistantDb.answers.shift() ?? { reply: 'Default answer.', links: [], refused: false, signedIn: false };
    if ('status' in next) return HttpResponse.json({ error: 'failed', code: next.code }, { status: next.status });
    return HttpResponse.json(next);
  }),
];
