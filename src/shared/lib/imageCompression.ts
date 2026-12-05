/**
 * LAYER    shared/lib
 * ROLE     Browser-side photo compression (task 015, ADR 0010): decode -> canvas resize to at most 1280 px on the
 *          longest side -> WebP 0.72, or JPEG 0.75 when the browser cannot encode WebP (the blob type differs).
 *          Re-encoding through a canvas drops EXIF (GPS, device). The API refuses anything above 300 kB.
 * RULES    Inputs: JPEG / PNG / WebP up to 5 MB (the brief's limit); anything else throws PhotoInputError.
 */
export const PHOTO_INPUT_TYPES = ['image/jpeg', 'image/png', 'image/webp'] as const;
export const PHOTO_INPUT_MAX_BYTES = 5 * 1024 * 1024;
export const PHOTO_UPLOAD_MAX_BYTES = 300 * 1024;
export const PHOTO_MAX_SIDE = 1280;

export class PhotoInputError extends Error {
  constructor(readonly reason: 'type' | 'size' | 'decode' | 'tooLarge') {
    super(`photo ${reason}`);
    this.name = 'PhotoInputError';
  }
}

export interface ICompressedPhoto {
  blob: Blob;
  type: 'image/webp' | 'image/jpeg';
  size: number;
  width: number;
  height: number;
}

export function fitWithin(width: number, height: number, max = PHOTO_MAX_SIDE): { width: number; height: number } {
  const scale = Math.min(1, max / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

function toBlob(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality));
}

async function decode(file: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; close: () => void }> {
  try {
    const bitmap = await createImageBitmap(file);
    return { source: bitmap, width: bitmap.width, height: bitmap.height, close: () => bitmap.close() };
  } catch {
    throw new PhotoInputError('decode');
  }
}

export async function compressImage(file: File): Promise<ICompressedPhoto> {
  if (!(PHOTO_INPUT_TYPES as readonly string[]).includes(file.type)) throw new PhotoInputError('type');
  if (file.size > PHOTO_INPUT_MAX_BYTES) throw new PhotoInputError('size');
  const image = await decode(file);
  try {
    const size = fitWithin(image.width, image.height);
    const canvas = document.createElement('canvas');
    canvas.width = size.width;
    canvas.height = size.height;
    const context = canvas.getContext('2d');
    if (!context) throw new PhotoInputError('decode');
    context.drawImage(image.source, 0, 0, size.width, size.height);
    let blob = await toBlob(canvas, 'image/webp', 0.72);
    if (!blob || blob.type !== 'image/webp') blob = await toBlob(canvas, 'image/jpeg', 0.75);
    if (!blob) throw new PhotoInputError('decode');
    if (blob.size > PHOTO_UPLOAD_MAX_BYTES) throw new PhotoInputError('tooLarge');
    return { blob, type: blob.type === 'image/webp' ? 'image/webp' : 'image/jpeg', size: blob.size, ...size };
  } finally {
    image.close();
  }
}
