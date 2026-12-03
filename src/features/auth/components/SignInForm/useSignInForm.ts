/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC - no JSX, no styles, no text)
 * ROLE     Sign-in form state (react-hook-form + signInSchema), submit through useLogin, then go back to the
 *          page that asked for sign-in (ProtectedRoute puts it in location.state.from) or home.
 *          Failures become i18n keys: the auth-specific codes get the auth wording, others the common one.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import data from './SignInForm.data.json';
import { useLogin } from '../../hooks/useLogin';
import { signInSchema } from '../../signInSchema';
import type { SignInFormValues } from '../../signInSchema';
import { paths } from '@/routes/paths';

export interface ISignInFormState {
  emailField: UseFormRegisterReturn<'email'>;
  passwordField: UseFormRegisterReturn<'password'>;
  onSubmit: (event?: BaseSyntheticEvent) => Promise<void>;
  isSubmitting: boolean;
  emailErrorKey: string | undefined;
  passwordErrorKey: string | undefined;
  /** i18n key of the backend refusal (wrong credentials, unverified, disabled, rate limited, network...). */
  serverErrorKey: string | undefined;
}

function redirectTarget(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  // Only same-app paths: never navigate to something that is not an internal absolute path.
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : paths.home;
}

export function useSignInForm(): ISignInFormState {
  const form = useForm<SignInFormValues>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } });
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await login.mutateAsync(values);
      await navigate(redirectTarget(location.state), { replace: true });
    } catch {
      form.resetField('password');
    }
  });

  const code = login.error?.code;
  return {
    emailField: form.register('email'),
    passwordField: form.register('password'),
    onSubmit,
    isSubmitting: form.formState.isSubmitting,
    emailErrorKey: form.formState.errors.email?.message,
    passwordErrorKey: form.formState.errors.password?.message,
    serverErrorKey: code ? `${data.codesWithAuthMessage.includes(code) ? 'auth' : 'common'}:errors.${code}` : undefined,
  };
}
