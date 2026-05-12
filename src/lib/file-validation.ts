export const SUPPORTED_IMAGE_TYPES = ['image/png', 'image/jpeg'] as const;
export const MAX_FILE_SIZE_BYTES = 8 * 1024 * 1024;
export const MAX_IMAGE_DIMENSION = 4096;

export interface FileValidationResult {
  ok: boolean;
  message?: string;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function validateImageFile(file: Pick<File, 'type' | 'size' | 'name'>): FileValidationResult {
  if (!SUPPORTED_IMAGE_TYPES.includes(file.type as (typeof SUPPORTED_IMAGE_TYPES)[number])) {
    return {
      ok: false,
      message: `“${file.name}” is not a supported image. Choose a PNG or JPEG file and try again.`,
    };
  }
  if (file.size <= 0) {
    return { ok: false, message: `“${file.name}” appears to be empty. Choose a readable PNG or JPEG.` };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return {
      ok: false,
      message: `“${file.name}” is ${formatBytes(file.size)}. Choose an image under ${formatBytes(MAX_FILE_SIZE_BYTES)} for a responsive browser-only conversion.`,
    };
  }
  return { ok: true };
}

export function validateImageDimensions(width: number, height: number): FileValidationResult {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return { ok: false, message: 'This file could not be decoded as an image. Try a different PNG or JPEG.' };
  }
  if (width > MAX_IMAGE_DIMENSION || height > MAX_IMAGE_DIMENSION) {
    return {
      ok: false,
      message: `This image is ${width}×${height}px. Choose an image no larger than ${MAX_IMAGE_DIMENSION}px on either side.`,
    };
  }
  return { ok: true };
}
