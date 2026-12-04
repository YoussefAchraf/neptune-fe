/**
 * LAYER    features/<name>/components/<Thing>/use<Thing>.ts  (component LOGIC - no JSX, no styles, no text)
 * ROLE     Sign-in form state (react-hook-form + signInSchema), submit through useLogin, then go back to the
 *          page that asked for sign-in (ProtectedRoute puts it in location.state.from) or the map.
 *          After EMAIL_NOT_VERIFIED the user can ask for a new verification link (same 202 either way).
 */
import { zodResolver } from '@hookform/resolvers/zod';
import type { BaseSyntheticEvent } from 'react';
import { useForm } from 'react-hook-form';
import type { UseFormRegisterReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiLocale, errorKey } from '../../authErrors';
import { useResendVerification } from '../../hooks/useAccount';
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
  canResend: boolean;
  resend: () => void;
  isResending: boolean;
  resent: boolean;
}

function redirectTarget(state: unknown): string {
  const from = (state as { from?: unknown } | null)?.from;
  // Only same-app paths: never navigate to something that is not an internal absolute path.
  return typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : paths.map;
}

export function useSignInForm(): ISignInFormState {
  const { i18n } = useTranslation();
  const form = useForm<SignInFormValues>({ resolver: zodResolver(signInSchema), defaultValues: { email: '', password: '' } });
  const login = useLogin();
  const resendMutation = useResendVerification();
  const navigate = useNavigate();
  const location = useLocation();

  const onSubmit = form.handleSubmit(async (values) => {
    resendMutation.reset();
    try {
      await login.mutateAsync(values);
      await navigate(redirectTarget(location.state), { replace: true });
    } catch {
      form.resetField('password');
    }
  });

  return {
    emailField: form.register('email'),
    passwordField: form.register('password'),
    onSubmit,
    isSubmitting: form.formState.isSubmitting,
    emailErrorKey: form.formState.errors.email?.message,
    passwordErrorKey: form.formState.errors.password?.message,
    serverErrorKey: errorKey(login.error),
    canResend: login.error?.code === 'EMAIL_NOT_VERIFIED',
    resend: () => resendMutation.mutate({ email: form.getValues('email').trim(), locale: apiLocale(i18n.resolvedLanguage) }),
    isResending: resendMutation.isPending,
    resent: resendMutation.isSuccess,
  };
}
