import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react';
import type { ReactElement, ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { useLogout } from './useLogout';
import { sessionDraftKey, writeSessionDraft } from '@/shared/lib/sessionDraftStorage';
import { signInAs } from '@/test/handlers/authHandlers';

describe('useLogout', () => {
  it('removes the logger draft of this browser (ADR 0009)', async () => {
    signInAs();
    writeSessionDraft('user-1', { version: 1 });
    const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }): ReactElement => <QueryClientProvider client={client}>{children}</QueryClientProvider>;
    const { result } = renderHook(() => useLogout(), { wrapper });
    act(() => result.current.mutate());
    await waitFor(() => expect(result.current.isIdle).toBe(false));
    await waitFor(() => expect(result.current.isPending).toBe(false));
    expect(window.localStorage.getItem(sessionDraftKey('user-1'))).toBeNull();
  });
});
