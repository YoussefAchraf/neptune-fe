/**
 * TEST     MSW handlers for pollution photos (et-be docs/features/photos.md): `photoDb.photos` is the list GET
 *          /surf-sessions/{id}/photos answers; DELETE removes from it. Uploads are tested by spying on
 *          sessionsApi.uploadPhoto (jsdom XHR does not carry Blob bodies reliably).
 */
import { http, HttpResponse } from 'msw';
import type { ISessionPhoto } from '@/features/sessions/api/sessionsApi';

export function makePhoto(overrides: Partial<ISessionPhoto> = {}): ISessionPhoto {
  const id = overrides.id ?? 'photo-1';
  return { id, surfSessionId: 'session-1', mimeType: 'image/webp', width: 1280, height: 960, bytes: 150_000, createdAt: '2026-06-01T10:00:00.000Z', url: `/v1/photos/${id}`, ...overrides };
}

export const photoDb: { photos: ISessionPhoto[]; calls: string[] } = { photos: [], calls: [] };

export function resetPhotoDb(): void {
  photoDb.photos = [];
  photoDb.calls = [];
}

export const photoHandlers = [
  http.get('/api/v1/surf-sessions/:id/photos', ({ params }) => HttpResponse.json({ items: photoDb.photos.filter((photo) => photo.surfSessionId === params['id']) })),
  http.delete('/api/v1/photos/:photoId', ({ params }) => {
    photoDb.calls.push(`delete:${String(params['photoId'])}`);
    photoDb.photos = photoDb.photos.filter((photo) => photo.id !== params['photoId']);
    return new HttpResponse(null, { status: 204 });
  }),
];
