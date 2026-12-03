/**
 * LAYER    features/<name>/pages/<Thing>Page/use<Thing>Page.ts  (page LOGIC)
 * ROLE     Register form -> 202 -> "Check your inbox" state with a Resend button (60 s visual cooldown).
 *          The same 202 is returned for an existing email (no enumeration): the UI shows the same state.
 */
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import type { UseFormReturn } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { registerSchema } from '../../accountSchemas';
import type { RegisterFormValues } from '../../accountSchemas';
import { apiLocale, errorKey } from '../../authErrors';
import { useRegister, useResendVerification } from '../../hooks/useAccount';

const COOLDOWN_S = 60;

export interface IRegisterPageState {
  form: UseFormReturn<RegisterFormValues>;
  onSubmit: () => Promise<void>;
  sentTo: string | null;
  serverErrorKey: string | undefined;
  fieldErrorKey: (field: keyof RegisterFormValues) => string | undefined;
  resend: () => void;
  isResending: boolean;
  cooldown: number;
  startOver: () => void;
}

export function useRegisterPage(): IRegisterPageState {
  const { i18n } = useTranslation();
  const form = useForm<RegisterFormValues>({ resolver: zodResolver(registerSchema), defaultValues: { displayName: '', email: '', password: '', ageConfirmed: false } });
  const register = useRegister();
  const resendMutation = useResendVerification();
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [cooldown, setCooldown] = useState(0);

  useEffect(() => {
    if (cooldown <= 0) return undefined;
    const timer = setTimeout(() => setCooldown((value) => value - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const onSubmit = form.handleSubmit(async (values) => {
    const email = values.email.trim();
    try {
      await register.mutateAsync({ email, password: values.password, displayName: values.displayName.trim(), locale: apiLocale(i18n.resolvedLanguage), ageConfirmed: true });
      setSentTo(email);
      setCooldown(COOLDOWN_S);
    } catch {
      // shown through serverErrorKey / field errors
    }
  });

  return {
    form,
    onSubmit,
    sentTo,
    serverErrorKey: errorKey(register.error),
    fieldErrorKey: (field) => form.formState.errors[field]?.message,
    resend: () => {
      if (!sentTo || cooldown > 0) return;
      resendMutation.mutate({ email: sentTo, locale: apiLocale(i18n.resolvedLanguage) }, { onSuccess: () => setCooldown(COOLDOWN_S) });
    },
    isResending: resendMutation.isPending,
    cooldown,
    startOver: () => {
      setSentTo(null);
      register.reset();
      form.reset();
    },
  };
}
