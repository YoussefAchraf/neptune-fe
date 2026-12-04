import { beforeEach, describe, expect, it } from 'vitest';
import { loadSessionDraft } from './useSessionDraft';
import { emptySession } from '../sessionSchema';
import { clearSessionDrafts, sessionDraftKey, writeSessionDraft } from '@/shared/lib/sessionDraftStorage';

const ALICE = '00000000-0000-4000-8000-0000000000a1';
const BOB = '00000000-0000-4000-8000-0000000000b1';
const draft = { version: 1, savedAt: '2026-12-04T08:00:00.000Z', values: { ...emptySession('spot-1'), notes: 'glassy' } };

describe('logger draft storage (ADR 0009)', () => {
  beforeEach(() => window.localStorage.clear());

  it('keeps one draft per user id', () => {
    writeSessionDraft(ALICE, draft);
    expect(sessionDraftKey(ALICE)).toBe(`neptune:surfSessionDraft:v1:${ALICE}`);
    expect(loadSessionDraft(ALICE)).toEqual(draft);
    expect(loadSessionDraft(BOB)).toBeNull();
  });

  it('drops an unknown version or a shape that does not parse', () => {
    writeSessionDraft(ALICE, { ...draft, version: 2 });
    expect(loadSessionDraft(ALICE)).toBeNull();
    expect(window.localStorage.getItem(sessionDraftKey(ALICE))).toBeNull();

    writeSessionDraft(BOB, { ...draft, values: { ...draft.values, symptoms: ['otitis'] } });
    expect(loadSessionDraft(BOB)).toBeNull();
    window.localStorage.setItem(sessionDraftKey(BOB), '{not json');
    expect(loadSessionDraft(BOB)).toBeNull();
  });

  it('clears every draft of the browser on logout, and nothing else', () => {
    writeSessionDraft(ALICE, draft);
    writeSessionDraft(BOB, draft);
    window.localStorage.setItem('neptune:surfSessionDraft:v0:old', '{}');
    window.localStorage.setItem('neptune.ui.prefs', '{"version":1}');
    clearSessionDrafts();
    expect(Object.keys(window.localStorage)).toEqual(['neptune.ui.prefs']);
  });
});
