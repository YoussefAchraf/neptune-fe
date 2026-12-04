import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import ModerationPage from './ModerationPage';
import { makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { makeReviewSession, makeReviewSpot, moderationDb } from '@/test/handlers/moderationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderPage(): void {
  const user = makeTestUser({ platformRole: 'moderator' });
  signInAs(user);
  renderWithProviders(<ModerationPage />, { route: '/moderation', user });
}

describe('ModerationPage', () => {
  it('shows the regions and approves a suggested spot', async () => {
    moderationDb.spots = [makeReviewSpot(), makeReviewSpot({ id: 'spot-pending-2', name: 'Santocha' })];
    renderPage();
    expect(await screen.findByText('You review: FR-*.')).toBeInTheDocument();
    const row = (await screen.findByText(/La Piste/)).closest('li') as HTMLElement;
    expect(within(row).getByText('FR-40')).toBeInTheDocument();
    await userEvent.click(within(row).getByRole('button', { name: 'Approve' }));
    await waitFor(() => expect(screen.queryByText(/La Piste/)).not.toBeInTheDocument());
    expect(screen.getByText(/Santocha/)).toBeInTheDocument();
    expect(moderationDb.calls).toEqual(['spot:approve:spot-pending-1']);
  });

  it('reviews flagged pollution reports without showing who reported them', async () => {
    moderationDb.sessions = [makeReviewSession()];
    renderPage();
    await userEvent.click(await screen.findByRole('tab', { name: 'Pollution reports' }));
    expect(await screen.findByText('Oily film near the outlet')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.queryByText(/ada@example.com/)).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Validate' }));
    expect(await screen.findByText('No report to review')).toBeInTheDocument();
    expect(moderationDb.calls).toEqual(['report:validate:report-1']);
  });

  it('says when no region is assigned and the queue is empty', async () => {
    moderationDb.scope = { allRegions: false, regions: [] };
    renderPage();
    expect(await screen.findByText('No region is assigned to you yet - ask a super admin.')).toBeInTheDocument();
    expect(await screen.findByText('No spot to review')).toBeInTheDocument();
  });
});
