import { screen } from '@testing-library/react';
import { Route, Routes, useLocation } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { GuestRoute, ProtectedRoute } from './RouteGuards';
import { signInAs } from '@/test/handlers/authHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function SignInProbe(): React.ReactElement {
  const location = useLocation();
  return <p>sign-in page from {(location.state as { from?: string } | null)?.from ?? '-'}</p>;
}

function renderAt(route: string): void {
  renderWithProviders(
    <Routes>
      <Route path="/map" element={<p>map page</p>} />
      <Route element={<GuestRoute />}>
        <Route path="/sign-in" element={<SignInProbe />} />
      </Route>
      <Route element={<ProtectedRoute />}>
        <Route path="/spots" element={<p>spots page</p>} />
      </Route>
    </Routes>,
    { route },
  );
}

describe('route guards', () => {
  it('sends a visitor from a protected page to sign-in, remembering where they wanted to go', async () => {
    renderAt('/spots?near=biarritz');
    expect(await screen.findByText('sign-in page from /spots?near=biarritz')).toBeInTheDocument();
  });

  it('lets a signed-in user through', async () => {
    signInAs();
    renderAt('/spots');
    expect(await screen.findByText('spots page')).toBeInTheDocument();
  });

  it('sends a signed-in user away from the sign-in page, to the map', async () => {
    signInAs();
    renderAt('/sign-in');
    expect(await screen.findByText('map page')).toBeInTheDocument();
  });
});
