import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { SuggestSpotDialog } from './SuggestSpotDialog';
import { makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { makeReviewSpot, moderationDb } from '@/test/handlers/moderationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderDialog(onClose = vi.fn(), onPickOnMap = vi.fn()): void {
  const user = makeTestUser();
  signInAs(user);
  renderWithProviders(<SuggestSpotDialog open position={{ lat: 43.6512345, lng: -1.4456789 }} onClose={onClose} onPickOnMap={onPickOnMap} />, { user });
}

describe('SuggestSpotDialog', () => {
  it('sends a suggestion with the picked position and closes', async () => {
    const onClose = vi.fn();
    renderDialog(onClose);
    expect(screen.getByLabelText(/Latitude/)).toHaveValue('43.65123');
    expect(screen.getByLabelText(/Longitude/)).toHaveValue('-1.44568');
    const send = screen.getByRole('button', { name: 'Send suggestion' });
    expect(send).toBeDisabled();
    await userEvent.type(screen.getByLabelText(/Spot name/), 'La Piste');
    await userEvent.type(screen.getByLabelText(/^Town/), 'Capbreton');
    await userEvent.type(screen.getByLabelText(/Country code/), 'f1');
    expect(screen.getByText('Check this value')).toBeInTheDocument();
    await userEvent.clear(screen.getByLabelText(/Country code/));
    await userEvent.type(screen.getByLabelText(/Country code/), 'fr');
    await userEvent.type(screen.getByLabelText(/Area code/), '40');
    await userEvent.selectOptions(screen.getByLabelText(/Break/), 'point');
    await userEvent.click(send);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(moderationDb.calls).toEqual(['submit:La Piste']);
    expect(moderationDb.submissions[0]).toMatchObject({ countryCode: 'FR', adminAreaCode: '40', lat: 43.65123, lng: -1.44568, breakType: 'point' });
  });

  it('lists earlier suggestions with their status and offers the map pick', async () => {
    moderationDb.submissions = [makeReviewSpot({ status: 'verified' })];
    const onPickOnMap = vi.fn();
    renderDialog(vi.fn(), onPickOnMap);
    expect(await screen.findByText('On the map')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Pick on the map' }));
    expect(onPickOnMap).toHaveBeenCalled();
  });
});
