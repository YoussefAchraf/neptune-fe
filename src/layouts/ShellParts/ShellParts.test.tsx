import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HomeLink } from './ShellParts';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderAt(route: string): void {
  renderWithProviders(
    <>
      <HomeLink>Neptune</HomeLink>
      <Routes>
        <Route index element={<p>landing hero</p>} />
        <Route path="/spots/:id" element={<p>spot page</p>} />
      </Routes>
    </>,
    { route },
  );
}

describe('HomeLink (the logo)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('leads to the landing and back to its top from any page', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    renderAt('/spots/1');
    await userEvent.click(screen.getByRole('link', { name: 'Neptune' }));
    expect(await screen.findByText('landing hero')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' });
  });

  it('scrolls smoothly back to the hero when already on the landing', async () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
    renderAt('/#how');
    await userEvent.click(screen.getByRole('link', { name: 'Neptune' }));
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });
  });

});
