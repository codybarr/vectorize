import { validateImageDimensions } from './file-validation';

export interface ImageMetadata {
  width: number;
  height: number;
  hasTransparency: boolean;
}

export async function readImageMetadata(file: File): Promise<ImageMetadata> {
  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error('This file could not be decoded as an image. Try a different PNG or JPEG.');

  const validation = validateImageDimensions(bitmap.width, bitmap.height);
  if (!validation.ok) {
    bitmap.close();
    throw new Error(validation.message);
  }

  const hasTransparency = await detectTransparency(bitmap, file.type);
  const metadata = { width: bitmap.width, height: bitmap.height, hasTransparency };
  bitmap.close();
  return metadata;
}

async function detectTransparency(bitmap: ImageBitmap, mimeType: string): Promise<boolean> {
  if (mimeType === 'image/jpeg') return false;
  const size = 32;
  const canvas = new OffscreenCanvas(size, size);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  ctx.drawImage(bitmap, 0, 0, size, size);
  const data = ctx.getImageData(0, 0, size, size).data;
  for (let i = 3; i < data.length; i += 4) {
    if (data[i] < 250) return true;
  }
  return false;
}
