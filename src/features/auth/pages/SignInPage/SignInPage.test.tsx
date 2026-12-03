import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import SignInPage from './SignInPage';
import { TEST_PASSWORD, authDb } from '@/test/handlers/authHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

function renderSignIn(): void {
  renderWithProviders(
    <Routes>
      <Route path="/sign-in" element={<SignInPage />} />
      <Route path="/" element={<p>home page</p>} />
    </Routes>,
    { route: '/sign-in' },
  );
}

async function submit(email: string, password: string): Promise<void> {
  const user = userEvent.setup();
  if (email) await user.type(screen.getByLabelText('Email'), email);
  if (password) await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Sign in' }));
}

describe('SignInPage (real apiClient + hooks, backend simulated by MSW)', () => {
  it('signs in and goes to the home page', async () => {
    renderSignIn();
    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    await submit('ada@example.com', TEST_PASSWORD);
    expect(await screen.findByText('home page')).toBeInTheDocument();
    expect(authDb.session).not.toBeNull();
  });

  it('validates on the client before calling the backend', async () => {
    renderSignIn();
    await submit('', '');
    expect(await screen.findByText('Enter your email address.')).toBeInTheDocument();
    expect(screen.getByText('Enter your password.')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toHaveAttribute('aria-invalid', 'true');
    expect(authDb.session).toBeNull();
  });

  it('shows the backend refusal and clears the password', async () => {
    renderSignIn();
    await submit('ada@example.com', 'wrong-password');
    expect(await screen.findByRole('alert')).toHaveTextContent('Wrong email or password.');
    expect(screen.getByLabelText('Password')).toHaveValue('');
  });

  it('explains an unverified email address', async () => {
    renderSignIn();
    await submit('new@example.com', TEST_PASSWORD);
    expect(await screen.findByRole('alert')).toHaveTextContent('Confirm your email address first');
  });
});
