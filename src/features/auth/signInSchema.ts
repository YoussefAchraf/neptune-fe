/**
 * LAYER    features/<name>  (feature-root schema)
 * ROLE     Client-side validation of the sign-in form, same bounds as auth.yaml LoginRequest (email <= 254,
 *          password 8-128). Instant feedback only: the backend decides.
 * RULES    Messages are i18n KEYS, never text.
 */
import { z } from 'zod';

export const signInSchema = z.object({
  email: z.string().trim().min(1, 'auth:validation.emailRequired').max(254, 'auth:validation.emailInvalid').pipe(z.email('auth:validation.emailInvalid')),
  password: z.string().min(1, 'auth:validation.passwordRequired').min(8, 'auth:validation.passwordTooShort').max(128, 'auth:validation.passwordTooLong'),
});

export type SignInFormValues = z.infer<typeof signInSchema>;
