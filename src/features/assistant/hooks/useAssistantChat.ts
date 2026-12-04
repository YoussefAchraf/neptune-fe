/**
 * LAYER    features/<name>/hooks
 * ROLE     The conversation: messages kept in memory (never in storage - the server stores nothing either),
 *          one request at a time, the last turns sent as context, errors shown inline with a retry.
 */
import { useMutation } from '@tanstack/react-query';
import { useCallback, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ASSISTANT_LIMITS, assistantApi } from '../api/assistantApi';
import type { IAssistantLink, IAssistantMessage } from '../api/assistantApi';
import { ApiError } from '@/shared/lib/apiError';
import type { ErrorCode } from '@/shared/types/errorCodes';

export interface IChatEntry {
  id: number;
  role: 'user' | 'assistant';
  text: string;
  links: IAssistantLink[];
  /** Set on a failed answer: the bubble shows the error and a retry button. */
  error: ErrorCode | null;
  /** true until the typing animation of this answer has finished. */
  animate: boolean;
}

export interface IAssistantChat {
  entries: IChatEntry[];
  pending: boolean;
  send: (text: string) => void;
  retry: () => void;
  reset: () => void;
  finishAnimation: (id: number) => void;
}

/** The context sent with a question: the last successful turns, oldest first, ending with the question. */
export function buildHistory(entries: IChatEntry[]): IAssistantMessage[] {
  const turns = entries.filter((entry) => entry.error === null).map(({ role, text }) => ({ role, text }));
  const recent = turns.slice(-ASSISTANT_LIMITS.messages);
  const firstUser = recent.findIndex((turn) => turn.role === 'user');
  return firstUser < 0 ? [] : recent.slice(firstUser);
}

export function useAssistantChat(): IAssistantChat {
  const { i18n } = useTranslation();
  const [entries, setEntries] = useState<IChatEntry[]>([]);
  const nextId = useRef(1);
  const language: 'en' | 'fr' = i18n.language.startsWith('fr') ? 'fr' : 'en';

  const mutation = useMutation({
    mutationFn: (history: IAssistantMessage[]) => assistantApi.ask(history, language),
  });

  const ask = useCallback((withQuestion: IChatEntry[]) => {
    const history = buildHistory(withQuestion);
    mutation.mutate(history, {
      onSuccess: (answer) => {
        setEntries((current) => [...current, { id: nextId.current++, role: 'assistant', text: answer.reply, links: answer.links, error: null, animate: true }]);
      },
      onError: (error) => {
        setEntries((current) => [...current, { id: nextId.current++, role: 'assistant', text: '', links: [], error: error instanceof ApiError ? error.code : 'INTERNAL_ERROR', animate: false }]);
      },
    });
  }, [mutation]);

  const send = useCallback((raw: string) => {
    const text = raw.trim().slice(0, ASSISTANT_LIMITS.userChars);
    if (text.length === 0 || mutation.isPending) return;
    const next = [...entries, { id: nextId.current++, role: 'user' as const, text, links: [], error: null, animate: false }];
    setEntries(next);
    ask(next);
  }, [ask, entries, mutation.isPending]);

  const retry = useCallback(() => {
    if (mutation.isPending) return;
    const withoutError = entries.at(-1)?.error ? entries.slice(0, -1) : entries;
    setEntries(withoutError);
    ask(withoutError);
  }, [ask, entries, mutation.isPending]);

  return {
    entries,
    pending: mutation.isPending,
    send,
    retry,
    reset: () => {
      mutation.reset();
      setEntries([]);
    },
    finishAnimation: (id) => setEntries((current) => current.map((entry) => (entry.id === id ? { ...entry, animate: false } : entry))),
  };
}
