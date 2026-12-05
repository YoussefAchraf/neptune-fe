/**
 * TEST     Render with the app's providers and a FRESH QueryClient per test (no cache leaks between
 *          tests). Retries off so failures surface immediately. `route` sets the starting URL (guards, redirects).
 *          `user` seeds the current-user cache, as the signed-in shell does after whoami.
 */
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { CURRENT_USER_KEY } from '@/shared/lib/currentUser';
import type { ICurrentUser } from '@/shared/types/user';

export function renderWithProviders(ui: ReactElement, options: { route?: string; user?: ICurrentUser } = {}): RenderResult {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  if (options.user) queryClient.setQueryData(CURRENT_USER_KEY, options.user);
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter initialEntries={[options.route ?? '/']}>{ui}</MemoryRouter>
    </QueryClientProvider>,
  );
}
