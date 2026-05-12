import { describe, expect, test } from 'bun:test';
import { validateImageFile } from '../../src/lib/file-validation';
import { initialSession, reduceSession } from '../../src/app/state';

describe('browser workflow contract: error and disabled states', () => {
  test('unsupported uploads become actionable upload errors', () => {
    const validation = validateImageFile({ name: 'vector.svg', type: 'image/svg+xml', size: 500 });
    const session = reduceSession(initialSession, { type: 'UPLOAD_ERROR', message: validation.message ?? 'Unsupported file' });
    expect(session.state).toBe('upload_error');
    expect(session.errorMessage).toContain('PNG or JPEG');
  });

  test('download remains unavailable before a vectorized result exists', () => {
    expect(initialSession.currentResult).toBeUndefined();
    expect(initialSession.state).toBe('idle');
  });

  test('vectorizing state exposes clear in-progress status', () => {
    const session = reduceSession(initialSession, { type: 'VECTORIZING', startedAt: 1, requestId: 123 });
    expect(session.state).toBe('vectorizing');
    expect(session.message).toContain('WebAssembly');
  });
});
