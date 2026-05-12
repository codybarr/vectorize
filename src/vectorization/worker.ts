import { vectorizeImage } from './vectorize';
import { validateSvgText } from './svg-validation';

export interface VectorizeRequestMessage {
  type: 'VECTORIZE';
  requestId: number;
  fileName: string;
  mimeType: string;
  bytes: ArrayBuffer;
}

export interface VectorizeSuccessMessage {
  type: 'VECTORIZE_SUCCESS';
  requestId: number;
  svgText: string;
  qualitySummary: string;
  durationMs: number;
  wasmSource: string;
}

export interface VectorizeErrorMessage {
  type: 'VECTORIZE_ERROR';
  requestId: number;
  message: string;
}

export type VectorizeWorkerMessage = VectorizeSuccessMessage | VectorizeErrorMessage;

self.addEventListener('message', async (event: MessageEvent<VectorizeRequestMessage>) => {
  const message = event.data;
  if (!message || message.type !== 'VECTORIZE') return;
  try {
    const result = await vectorizeImage({ fileName: message.fileName, mimeType: message.mimeType, bytes: message.bytes });
    const validation = validateSvgText(result.svgText);
    if (!validation.ok) throw new Error(validation.message);
    postMessage({ type: 'VECTORIZE_SUCCESS', requestId: message.requestId, ...result } satisfies VectorizeSuccessMessage);
  } catch (error) {
    postMessage({
      type: 'VECTORIZE_ERROR',
      requestId: message.requestId,
      message: error instanceof Error ? error.message : 'Vectorization failed. Try a simpler image.',
    } satisfies VectorizeErrorMessage);
  }
});

export {};
