/**
 * LAYER    features/<name>/hooks
 * ROLE     Pollution photos of a surf session (task 015): the list, and upload (compress in the browser first,
 *          then send the small WebP / JPEG) / delete mutations that refresh it.
 */
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import { sessionsApi } from '../api/sessionsApi';
import type { ISessionPhoto } from '../api/sessionsApi';
import { sessionsKeys } from '../api/sessionsQueries';
import { useSessionUser } from '@/shared/hooks/useSessionUser';
import type { ApiError } from '@/shared/lib/apiError';
import { compressImage } from '@/shared/lib/imageCompression';

export const MAX_PHOTOS = 3;

function usePhotosKey(sessionId: string): readonly unknown[] {
  return sessionsKeys.photos(useSessionUser()?.id ?? 'anonymous', sessionId);
}

export function useSessionPhotos(sessionId: string): UseQueryResult<ISessionPhoto[], ApiError> {
  return useQuery<ISessionPhoto[], ApiError>({ queryKey: usePhotosKey(sessionId), queryFn: () => sessionsApi.photos(sessionId), enabled: sessionId !== '' });
}

/** Errors are ApiError (server) or PhotoInputError (type, size, decode, tooLarge - before any upload). */
export function useUploadPhoto(sessionId: string): UseMutationResult<ISessionPhoto, Error, File> {
  const queryClient = useQueryClient();
  const key = usePhotosKey(sessionId);
  return useMutation<ISessionPhoto, Error, File>({
    mutationFn: async (file) => sessionsApi.uploadPhoto(sessionId, (await compressImage(file)).blob),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}

export function useDeletePhoto(sessionId: string): UseMutationResult<void, ApiError, string> {
  const queryClient = useQueryClient();
  const key = usePhotosKey(sessionId);
  return useMutation<void, ApiError, string>({
    mutationFn: (photoId) => sessionsApi.deletePhoto(photoId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
