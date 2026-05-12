import { describe, expect, test } from 'bun:test';
import { initialSession, reduceSession, type SourceImage, type VectorizedResult } from '../../src/app/state';

const source: SourceImage = {
  id: '1',
  fileName: 'sample.png',
  mimeType: 'image/png',
  sizeBytes: 10,
  width: 100,
  height: 80,
  hasTransparency: true,
  objectUrl: 'blob:sample',
  createdAt: 1,
};

const result: VectorizedResult = {
  sourceImageId: '1',
  svgText: '<svg><path d="M0 0"/></svg>',
  downloadFileName: 'sample.svg',
  generatedAt: 2,
  durationMs: 55,
  status: 'valid',
};

describe('conversion session reducer', () => {
  test('walks through accepted upload to preview ready to downloaded', () => {
    let session = reduceSession(initialSession, { type: 'VALIDATING_UPLOAD', requestId: 7 });
    expect(session.state).toBe('validating_upload');
    session = reduceSession(session, { type: 'UPLOAD_ACCEPTED', sourceImage: source });
    expect(session.state).toBe('ready_to_vectorize');
    session = reduceSession(session, { type: 'VECTORIZING', startedAt: 10, requestId: 7 });
    expect(session.state).toBe('vectorizing');
    session = reduceSession(session, { type: 'PREVIEW_READY', result, completedAt: 20, requestId: 7 });
    expect(session.state).toBe('preview_ready');
    session = reduceSession(session, { type: 'DOWNLOADED' });
    expect(session.state).toBe('downloaded');
  });

  test('ignores stale worker results', () => {
    const session = reduceSession(initialSession, { type: 'VECTORIZING', startedAt: 10, requestId: 9 });
    const stale = reduceSession(session, { type: 'PREVIEW_READY', result, completedAt: 20, requestId: 8 });
    expect(stale.state).toBe('vectorizing');
    expect(stale.currentResult).toBeUndefined();
  });

  test('captures upload and vectorization errors', () => {
    expect(reduceSession(initialSession, { type: 'UPLOAD_ERROR', message: 'Bad file' }).state).toBe('upload_error');
    const vectorizing = reduceSession(initialSession, { type: 'VECTORIZING', startedAt: 1, requestId: 4 });
    const failed = reduceSession(vectorizing, { type: 'VECTORIZATION_ERROR', requestId: 4, completedAt: 2, message: 'Nope' });
    expect(failed.state).toBe('vectorization_error');
    expect(failed.errorMessage).toBe('Nope');
  });
});
