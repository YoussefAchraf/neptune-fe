import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import AdminOrganizationsPage from './AdminOrganizationsPage';
import { slugify } from './useAdminOrganizationsPage';
import { parseRegions } from '../../hooks/useRegionLabel';
import { authDb, makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { makeTestOrganization, orgDb } from '@/test/handlers/organizationHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

describe('region and slug helpers', () => {
  it('parses comma-separated region codes and rejects malformed ones', () => {
    expect(parseRegions('fr-64, ES-*')).toEqual([{ countryCode: 'FR', adminAreaCode: '64' }, { countryCode: 'ES', adminAreaCode: '*' }]);
    expect(parseRegions('')).toEqual([]);
    expect(parseRegions('France')).toBeNull();
  });

  it('suggests a slug from the name', () => {
    expect(slugify('Surfrider Côte Basque!')).toBe('surfrider-cote-basque');
  });
});

describe('AdminOrganizationsPage', () => {
  function render(): void {
    const root = makeTestUser({ id: '00000000-0000-4000-8000-0000000000f1', email: 'root@example.com', displayName: 'Root', platformRole: 'super_admin' });
    authDb.users.push(root);
    signInAs(root);
    renderWithProviders(<AdminOrganizationsPage />, { route: '/admin/organizations', user: root });
  }

  it('creates an organization with a suggested slug and regions, then lists it', async () => {
    render();
    expect(await screen.findByText('No organization yet.')).toBeInTheDocument();
    await userEvent.type(screen.getByLabelText('Name'), 'Ocean Lab');
    expect(screen.getByLabelText(/Address/)).toHaveValue('ocean-lab');
    await userEvent.selectOptions(screen.getByLabelText('Plan'), 'pro');
    await userEvent.type(screen.getByLabelText('Regions'), 'nope');
    expect(screen.getByRole('button', { name: 'Create' })).toBeDisabled();
    await userEvent.clear(screen.getByLabelText('Regions'));
    await userEvent.type(screen.getByLabelText('Regions'), 'FR-64');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    const list = await screen.findByRole('list', { name: 'All organizations' });
    expect(within(list).getByText(/Ocean Lab/)).toBeInTheDocument();
    expect(orgDb.calls).toEqual(['create:ocean-lab']);
  });

  it('shows the slug conflict and edits regions in a dialog', async () => {
    orgDb.organizations.push(makeTestOrganization());
    render();
    await userEvent.type(await screen.findByLabelText('Name'), 'Surfrider');
    await userEvent.click(screen.getByRole('button', { name: 'Create' }));
    expect(await screen.findByRole('alert')).toHaveTextContent(/already|conflict/i);

    await userEvent.click(screen.getByRole('button', { name: 'Regions' }));
    const dialog = await screen.findByRole('dialog', { name: 'Regions of Surfrider' });
    const field = within(dialog).getByLabelText('Regions');
    await userEvent.clear(field);
    await userEvent.type(field, 'FR-40');
    await userEvent.click(within(dialog).getByRole('button', { name: 'Save' }));
    expect(await screen.findByText('FR - 40')).toBeInTheDocument();
    expect(orgDb.calls).toContain('regions:surfrider');
  });
});
