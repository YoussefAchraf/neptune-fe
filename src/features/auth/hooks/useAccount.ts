/**
 * LAYER    features/<name>/hooks
 * ROLE     Account mutations. Confirming an email signs the user in and updating the profile returns the
 *          fresh user: both write ['auth','me'] directly (no extra whoami, never queryClient.clear()).
 *          A password reset revokes every session on the backend, so the cached user becomes null.
 */
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { accountApi } from '../api/accountApi';
import type { IChangePasswordRequest, IRegisterRequest, IUpdateProfileRequest, Locale } from '../api/accountApi';
import { authKeys } from '../api/authQueries';
import type { ApiError } from '@/shared/lib/apiError';
import { clearSessionDrafts } from '@/shared/lib/sessionDraftStorage';
import type { ICurrentUser } from '@/shared/types/user';

export function useRegister(): UseMutationResult<void, ApiError, IRegisterRequest> {
  return useMutation<void, ApiError, IRegisterRequest>({ mutationFn: (body) => accountApi.register(body) });
}

export function useResendVerification(): UseMutationResult<void, ApiError, { email: string; locale: Locale }> {
  return useMutation<void, ApiError, { email: string; locale: Locale }>({ mutationFn: ({ email, locale }) => accountApi.resendVerification(email, locale) });
}

export function useConfirmEmail(): UseMutationResult<ICurrentUser, ApiError, string> {
  const queryClient = useQueryClient();
  return useMutation<ICurrentUser, ApiError, string>({
    mutationFn: (token) => accountApi.confirmEmail(token),
    onSuccess: (user) => queryClient.setQueryData(authKeys.me(), user),
  });
}

export function useRequestPasswordReset(): UseMutationResult<void, ApiError, { email: string; locale: Locale }> {
  return useMutation<void, ApiError, { email: string; locale: Locale }>({ mutationFn: ({ email, locale }) => accountApi.requestPasswordReset(email, locale) });
}

export function useConfirmPasswordReset(): UseMutationResult<void, ApiError, { token: string; newPassword: string }> {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, { token: string; newPassword: string }>({
    mutationFn: ({ token, newPassword }) => accountApi.confirmPasswordReset(token, newPassword),
    onSuccess: () => {
      clearSessionDrafts();
      queryClient.setQueryData(authKeys.me(), null);
    },
  });
}

export function useUpdateProfile(): UseMutationResult<ICurrentUser, ApiError, IUpdateProfileRequest> {
  const queryClient = useQueryClient();
  return useMutation<ICurrentUser, ApiError, IUpdateProfileRequest>({
    mutationFn: (body) => accountApi.updateProfile(body),
    onSuccess: (user) => queryClient.setQueryData(authKeys.me(), user),
  });
}

export function useChangePassword(): UseMutationResult<void, ApiError, IChangePasswordRequest> {
  return useMutation<void, ApiError, IChangePasswordRequest>({ mutationFn: (body) => accountApi.changePassword(body) });
}

/** GDPR export (task 013): downloads neptune-account-export.json (object URL + temporary anchor). */
export function useExportAccount(): UseMutationResult<void, ApiError, void> {
  return useMutation<void, ApiError, void>({
    mutationFn: async () => {
      const blob = await accountApi.exportData();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'neptune-account-export.json';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    },
  });
}

/** GDPR erasure (task 013): on success the session is gone - the cached user becomes null, user data dropped. */
export function useDeleteAccount(): UseMutationResult<void, ApiError, string> {
  const queryClient = useQueryClient();
  return useMutation<void, ApiError, string>({
    mutationFn: (password) => accountApi.requestDeletion(password),
    onSuccess: () => {
      clearSessionDrafts();
      queryClient.setQueryData(authKeys.me(), null);
      queryClient.removeQueries({ type: 'inactive' });
    },
  });
}
