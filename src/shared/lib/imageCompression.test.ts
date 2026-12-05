import { afterEach, describe, expect, it, vi } from 'vitest';
import { PhotoInputError, compressImage, fitWithin } from './imageCompression';

function mockCanvas(encodes: Record<string, number>): { drawImage: ReturnType<typeof vi.fn> } {
  const drawImage = vi.fn();
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function toBlob(callback: BlobCallback, type?: string) {
    const size = type ? encodes[type] : undefined;
    // A browser without a WebP encoder answers PNG: the type differs from the request.
    callback(size === undefined ? new Blob(['x'], { type: 'image/png' }) : new Blob([new Uint8Array(size)], { type }));
  });
  vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 4032, height: 3024, close: vi.fn() })));
  return { drawImage };
}

const photo = (type = 'image/jpeg', size = 4 * 1024 * 1024): File => {
  const file = new File(['x'], 'IMG_0001.jpg', { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
};

describe('imageCompression', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('fits the longest side within 1280 px and never enlarges', () => {
    expect(fitWithin(4032, 3024)).toEqual({ width: 1280, height: 960 });
    expect(fitWithin(3024, 4032)).toEqual({ width: 960, height: 1280 });
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 });
  });

  it('resizes a 4 MB phone photo to WebP', async () => {
    const { drawImage } = mockCanvas({ 'image/webp': 150_000 });
    const result = await compressImage(photo());
    expect(result).toMatchObject({ type: 'image/webp', size: 150_000, width: 1280, height: 960 });
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1280, 960);
  });

  it('falls back to JPEG when the browser cannot encode WebP', async () => {
    mockCanvas({ 'image/jpeg': 180_000 });
    expect(await compressImage(photo('image/png'))).toMatchObject({ type: 'image/jpeg', size: 180_000 });
  });

  it('refuses other types, files above 5 MB and results above 300 kB', async () => {
    mockCanvas({ 'image/webp': 400_000 });
    await expect(compressImage(photo('image/gif'))).rejects.toEqual(new PhotoInputError('type'));
    await expect(compressImage(photo('image/jpeg', 6 * 1024 * 1024))).rejects.toEqual(new PhotoInputError('size'));
    await expect(compressImage(photo())).rejects.toEqual(new PhotoInputError('tooLarge'));
  });
});
