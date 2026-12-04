import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { SessionPhotos } from './SessionPhotos';
import { sessionsApi } from '../../api/sessionsApi';
import { ApiError } from '@/shared/lib/apiError';
import type * as imageCompression from '@/shared/lib/imageCompression';
import { makeTestUser, signInAs } from '@/test/handlers/authHandlers';
import { makePhoto, photoDb } from '@/test/handlers/photoHandlers';
import { renderWithProviders } from '@/test/renderWithProviders';

vi.mock('@/shared/lib/imageCompression', async (importOriginal) => {
  const original = await importOriginal<typeof imageCompression>();
  return {
    ...original,
    compressImage: vi.fn(async (file: File) => {
      if (file.type === 'image/gif') throw new original.PhotoInputError('type');
      return { blob: new Blob(['x'], { type: 'image/webp' }), type: 'image/webp', size: 1, width: 1280, height: 960 };
    }),
  };
});

function renderPhotos(editable = true): void {
  const user = makeTestUser();
  signInAs(user);
  renderWithProviders(<SessionPhotos sessionId="session-1" editable={editable} />, { user });
}

const file = (type = 'image/jpeg'): File => new File(['x'], 'IMG_0001.jpg', { type });

describe('SessionPhotos', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('compresses and uploads a photo, then lists it', async () => {
    const upload = vi.spyOn(sessionsApi, 'uploadPhoto').mockImplementation(async () => {
      const photo = makePhoto();
      photoDb.photos.push(photo);
      return photo;
    });
    renderPhotos();
    expect(await screen.findByText('No photo yet.')).toBeInTheDocument();
    await userEvent.upload(screen.getByLabelText('Add a photo'), file());
    expect(await screen.findByRole('img', { name: 'Pollution photo 1' })).toHaveAttribute('src', '/api/v1/photos/photo-1');
    expect(upload).toHaveBeenCalledWith('session-1', expect.any(Blob));
    expect((upload.mock.calls[0]?.[1] as Blob).type).toBe('image/webp');
  });

  it('removes a photo and hides the picker at 3 photos', async () => {
    photoDb.photos = [makePhoto({ id: 'a' }), makePhoto({ id: 'b' }), makePhoto({ id: 'c' })];
    renderPhotos();
    expect(await screen.findByText('3 photos added - the maximum.')).toBeInTheDocument();
    expect(screen.queryByLabelText('Add a photo')).not.toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Remove photo 2' }));
    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(2));
    expect(photoDb.calls).toEqual(['delete:b']);
    expect(screen.getByLabelText('Add a photo')).toBeInTheDocument();
  });

  it('explains bad files and a full storage', async () => {
    vi.spyOn(sessionsApi, 'uploadPhoto').mockRejectedValue(new ApiError('PHOTO_STORAGE_FULL', 409, 'full'));
    renderPhotos();
    const input = await screen.findByLabelText('Add a photo');
    await userEvent.upload(input, file('image/gif'), { applyAccept: false });
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose a JPEG, PNG or WebP image.');
    await userEvent.upload(input, file());
    expect(await screen.findByRole('alert')).toHaveTextContent('Photos are temporarily unavailable (storage full). Your session is saved.');
  });

  it('shows nothing to a viewer when there is no photo', async () => {
    renderPhotos(false);
    await waitFor(() => expect(screen.queryByText('No photo yet.')).not.toBeInTheDocument());
    expect(screen.queryByLabelText('Add a photo')).not.toBeInTheDocument();
  });
});
