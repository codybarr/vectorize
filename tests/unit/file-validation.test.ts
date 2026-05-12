import { describe, expect, test } from 'bun:test';
import { MAX_FILE_SIZE_BYTES, validateImageDimensions, validateImageFile } from '../../src/lib/file-validation';

describe('file validation', () => {
  test('accepts PNG and JPEG files under the size limit', () => {
    expect(validateImageFile({ name: 'mark.png', type: 'image/png', size: 1024 }).ok).toBe(true);
    expect(validateImageFile({ name: 'photo.jpg', type: 'image/jpeg', size: 2048 }).ok).toBe(true);
  });

  test('rejects unsupported files with actionable guidance', () => {
    const result = validateImageFile({ name: 'icon.svg', type: 'image/svg+xml', size: 100 });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('PNG or JPEG');
  });

  test('rejects oversized files', () => {
    const result = validateImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: MAX_FILE_SIZE_BYTES + 1 });
    expect(result.ok).toBe(false);
    expect(result.message).toContain('under');
  });

  test('rejects impossible or excessive image dimensions', () => {
    expect(validateImageDimensions(0, 100).ok).toBe(false);
    expect(validateImageDimensions(5000, 100).ok).toBe(false);
    expect(validateImageDimensions(1200, 900).ok).toBe(true);
  });
});
