import { screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { HomeSwitch } from './Shells';
import { signInAs } from '@/test/handlers/authHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('HomeSwitch', () => {
  it('shows the landing to a signed-in user too (the logo always leads there)', async () => {
    signInAs();
    renderWithProviders(<HomeSwitch landing={<p>landing hero</p>} />);
    expect(await screen.findByText('landing hero')).toBeInTheDocument();
  });
});
