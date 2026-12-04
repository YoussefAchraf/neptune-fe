/**
 * LAYER    features/<name>/hooks
 * ROLE     Logger draft (ADR 0009, task 017): the form values of the signed-in user are kept on this device
 *          while they type (debounced 500 ms, flushed on unmount and before a submit) and restored when the
 *          logger opens again. The user always submits manually; a successful submit or a logout clears it.
 * RULES    Versioned shape: anything that does not parse as version 1 is dropped. Values only - no health data,
 *          no photos, nothing from the server. One draft per user id (the key includes it).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { z } from 'zod';
import { POLLUTION_LEVELS, POLLUTION_TYPES, PRODUCTS } from '../api/sessionsApi';
import type { SessionFormValues } from '../sessionSchema';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import { readSessionDraft, removeSessionDraft, writeSessionDraft } from '@/shared/lib/sessionDraftStorage';

export const DRAFT_SAVE_DELAY_MS = 500;
const count = z.number().int().min(0).max(10000).nullable();

const draftSchema = z.strictObject({
  version: z.literal(1),
  savedAt: z.iso.datetime(),
  values: z.strictObject({
    spotId: z.string().max(64),
    date: z.string().max(10),
    startTime: z.string().max(5),
    endTime: z.string().max(5),
    swimmersCount: count,
    watermenCount: count,
    fishingBoatsCount: count,
    leisureBoatsCount: count,
    sailingBoatsCount: count,
    productsUsed: z.array(z.enum(PRODUCTS)).max(PRODUCTS.length),
    productsOther: z.string().max(200),
    pollutionLevel: z.enum(POLLUTION_LEVELS),
    pollutionTypes: z.array(z.enum(POLLUTION_TYPES)).max(POLLUTION_TYPES.length),
    notes: z.string().max(1000),
  }),
});

export type SessionDraft = z.infer<typeof draftSchema>;

/** The stored draft of this user, or null (and the entry removed) when it is missing or not version 1. */
export function loadSessionDraft(userId: string): SessionDraft | null {
  const raw = readSessionDraft(userId);
  if (raw === null) return null;
  const parsed = draftSchema.safeParse(raw);
  if (!parsed.success) removeSessionDraft(userId);
  return parsed.success ? parsed.data : null;
}

export interface ISessionDraftState {
  /** The draft found when the logger opened (null = start fresh). */
  restored: SessionDraft | null;
  /** When the current values were last written to this device. */
  savedAt: string | null;
  save: (values: SessionFormValues) => void;
  saveNow: (values: SessionFormValues) => void;
  clear: () => void;
}

export function useSessionDraft(now: () => Date = () => new Date()): ISessionDraftState {
  const userId = useSessionUser()?.id ?? null;
  const [restored] = useState(() => (userId ? loadSessionDraft(userId) : null));
  const [savedAt, setSavedAt] = useState<string | null>(restored?.savedAt ?? null);
  const pending = useRef<{ timer: ReturnType<typeof setTimeout>; values: SessionFormValues } | null>(null);
  const clock = useRef(now);

  const write = useCallback((values: SessionFormValues): void => {
    if (!userId) return;
    const draft: SessionDraft = { version: 1, savedAt: clock.current().toISOString(), values };
    writeSessionDraft(userId, draft);
    setSavedAt(draft.savedAt);
  }, [userId]);

  const cancel = (): SessionFormValues | null => {
    const current = pending.current;
    if (current) clearTimeout(current.timer);
    pending.current = null;
    return current?.values ?? null;
  };

  const saveNow = useCallback((values: SessionFormValues): void => {
    cancel();
    write(values);
  }, [write]);

  const save = useCallback((values: SessionFormValues): void => {
    cancel();
    pending.current = { values, timer: setTimeout(() => saveNow(values), DRAFT_SAVE_DELAY_MS) };
  }, [saveNow]);

  const clear = useCallback((): void => {
    cancel();
    if (userId) removeSessionDraft(userId);
    setSavedAt(null);
  }, [userId]);

  useEffect(() => () => {
    const values = cancel();
    if (values && userId) writeSessionDraft(userId, { version: 1, savedAt: clock.current().toISOString(), values });
  }, [userId]);

  return { restored, savedAt, save, saveNow, clear };
}
