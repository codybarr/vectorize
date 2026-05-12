export type WorkflowState =
  | 'idle'
  | 'validating_upload'
  | 'ready_to_vectorize'
  | 'vectorizing'
  | 'preview_ready'
  | 'downloaded'
  | 'upload_error'
  | 'vectorization_error';

export interface SourceImage {
  id: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  width: number;
  height: number;
  hasTransparency: boolean;
  objectUrl: string;
  createdAt: number;
}

export interface VectorizedResult {
  sourceImageId: string;
  svgText: string;
  downloadFileName: string;
  qualitySummary?: string;
  generatedAt: number;
  durationMs?: number;
  status: 'valid' | 'invalid';
  errorMessage?: string;
}

export interface ConversionSession {
  currentSourceImage?: SourceImage;
  currentResult?: VectorizedResult;
  state: WorkflowState;
  startedAt?: number;
  completedAt?: number;
  message?: string;
  errorMessage?: string;
  requestId: number;
}

export type ConversionAction =
  | { type: 'RESET' }
  | { type: 'VALIDATING_UPLOAD'; requestId: number }
  | { type: 'UPLOAD_ACCEPTED'; sourceImage: SourceImage }
  | { type: 'UPLOAD_ERROR'; message: string }
  | { type: 'VECTORIZING'; startedAt: number; requestId: number }
  | { type: 'PREVIEW_READY'; result: VectorizedResult; completedAt: number; requestId: number }
  | { type: 'VECTORIZATION_ERROR'; message: string; completedAt: number; requestId: number }
  | { type: 'DOWNLOADED' };

export const initialSession: ConversionSession = { state: 'idle', requestId: 0 };

export function createRequestId(): number {
  return Date.now() + Math.floor(Math.random() * 1000);
}

export function reduceSession(session: ConversionSession, action: ConversionAction): ConversionSession {
  switch (action.type) {
    case 'RESET':
      return { ...initialSession, requestId: session.requestId + 1 };
    case 'VALIDATING_UPLOAD':
      return {
        state: 'validating_upload',
        requestId: action.requestId,
        message: 'Inspecting your image before vectorization begins…',
      };
    case 'UPLOAD_ACCEPTED':
      return {
        ...session,
        state: 'ready_to_vectorize',
        currentSourceImage: action.sourceImage,
        currentResult: undefined,
        errorMessage: undefined,
        message: 'Image accepted. Preparing browser-local vectorization.',
      };
    case 'UPLOAD_ERROR':
      return {
        ...session,
        state: 'upload_error',
        currentSourceImage: undefined,
        currentResult: undefined,
        errorMessage: action.message,
        message: undefined,
      };
    case 'VECTORIZING':
      return {
        ...session,
        state: 'vectorizing',
        startedAt: action.startedAt,
        completedAt: undefined,
        currentResult: undefined,
        requestId: action.requestId,
        message: 'Tracing shapes locally with WebAssembly-assisted vectorization…',
        errorMessage: undefined,
      };
    case 'PREVIEW_READY':
      if (action.requestId !== session.requestId) return session;
      return {
        ...session,
        state: 'preview_ready',
        currentResult: action.result,
        completedAt: action.completedAt,
        message: 'Vector preview ready. No pixels left the building.',
        errorMessage: undefined,
      };
    case 'VECTORIZATION_ERROR':
      if (action.requestId !== session.requestId) return session;
      return {
        ...session,
        state: 'vectorization_error',
        completedAt: action.completedAt,
        currentResult: undefined,
        errorMessage: action.message,
        message: undefined,
      };
    case 'DOWNLOADED':
      return { ...session, state: 'downloaded', message: 'SVG downloaded. Vectorize approves.' };
  }
}
