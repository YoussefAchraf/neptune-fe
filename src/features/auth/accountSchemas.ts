/**
 * LAYER    features/<name>  (feature-root schemas)
 * ROLE     Client-side validation of the account forms, same bounds as account.yaml (password 10-128,
 *          display name 1-50, home region <= 100). Messages are i18n KEYS. The backend decides.
 */
import { z } from 'zod';

const email = z.string().trim().min(1, 'auth:validation.emailRequired').max(254, 'auth:validation.emailInvalid').pipe(z.email('auth:validation.emailInvalid'));
const newPassword = z.string().min(10, 'auth:validation.newPasswordTooShort').max(128, 'auth:validation.passwordTooLong');

export const registerSchema = z.object({
  displayName: z.string().trim().min(1, 'auth:validation.displayNameRequired').max(50, 'auth:validation.displayNameTooLong'),
  email,
  password: newPassword,
  ageConfirmed: z.boolean().refine((value) => value, 'auth:validation.ageRequired'),
});
export type RegisterFormValues = z.infer<typeof registerSchema>;

export const emailSchema = z.object({ email });
export type EmailFormValues = z.infer<typeof emailSchema>;

export const resetPasswordSchema = z
  .object({ newPassword, confirmPassword: z.string() })
  .refine((values) => values.newPassword === values.confirmPassword, { path: ['confirmPassword'], message: 'auth:validation.passwordsDiffer' });
export type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export const profileSchema = z.object({
  displayName: z.string().trim().min(1, 'auth:validation.displayNameRequired').max(50, 'auth:validation.displayNameTooLong'),
  preferredSport: z.enum(['surf', 'bodyboard', 'kitesurf', 'windsurf', 'sup', 'swim', 'other', '']),
  homeRegion: z.string().trim().max(100, 'auth:validation.homeRegionTooLong'),
});
export type ProfileFormValues = z.infer<typeof profileSchema>;

export const changePasswordSchema = z
  .object({ currentPassword: z.string().min(1, 'auth:validation.passwordRequired').max(128, 'auth:validation.passwordTooLong'), newPassword, confirmPassword: z.string() })
  .refine((values) => values.newPassword === values.confirmPassword, { path: ['confirmPassword'], message: 'auth:validation.passwordsDiffer' });
export type ChangePasswordFormValues = z.infer<typeof changePasswordSchema>;

/** Visual-only strength (0-4) from length and character variety; the backend only enforces 10-128. */
export function passwordStrength(password: string): number {
  if (password.length < 10) return password.length ? 1 : 0;
  const variety = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((re) => re.test(password)).length;
  return Math.min(4, 1 + (password.length >= 14 ? 1 : 0) + (variety >= 3 ? 1 : 0) + (variety === 4 || password.length >= 20 ? 1 : 0));
}
