import { renderDownloadPanel } from '../components/download-panel';
import { renderPreviewPanel } from '../components/preview-panel';
import { renderStatusPanel } from '../components/status-panel';
import { renderUploadPanel } from '../components/upload-panel';
import { downloadSvg, svgFileNameFromSource } from '../lib/download';
import { validateImageFile } from '../lib/file-validation';
import { readImageMetadata } from '../lib/image-metadata';
import { validateSvgText } from '../vectorization/svg-validation';
import type { VectorizeWorkerMessage } from '../vectorization/worker';
import { createRequestId, initialSession, reduceSession, type ConversionSession, type SourceImage } from './state';

export class App {
  private session: ConversionSession = initialSession;
  private worker?: Worker;
  private uploadHost!: HTMLElement;
  private statusHost!: HTMLElement;
  private previewHost!: HTMLElement;
  private downloadHost!: HTMLElement;
  private staleObjectUrls = new Set<string>();

  constructor(private readonly root: HTMLElement) {}

  mount(): void {
    this.root.innerHTML = `
      <main class="site-shell">
        <div class="hero-grid">
          <div data-region="upload"></div>
          <div class="side-stack">
            <div data-region="status"></div>
            <div data-region="download"></div>
          </div>
        </div>
        <div data-region="preview"></div>
      </main>
    `;
    this.uploadHost = this.must('[data-region="upload"]');
    this.statusHost = this.must('[data-region="status"]');
    this.previewHost = this.must('[data-region="preview"]');
    this.downloadHost = this.must('[data-region="download"]');
    this.render();
  }

  private must(selector: string): HTMLElement {
    const element = this.root.querySelector<HTMLElement>(selector);
    if (!element) throw new Error(`Missing app region ${selector}`);
    return element;
  }

  private render(): void {
    renderUploadPanel(this.uploadHost, {
      state: this.session.state,
      errorMessage: this.session.state === 'upload_error' ? this.session.errorMessage : undefined,
      onFileSelected: (file) => void this.handleFile(file),
    });
    renderStatusPanel(this.statusHost, this.session);
    renderPreviewPanel(this.previewHost, this.session);
    renderDownloadPanel(this.downloadHost, this.session, { onDownload: () => this.handleDownload() });
  }

  private dispatch(action: Parameters<typeof reduceSession>[1]): void {
    this.session = reduceSession(this.session, action);
    this.render();
  }

  private async handleFile(file: File): Promise<void> {
    const requestId = createRequestId();
    const previousUrl = this.session.currentSourceImage?.objectUrl;
    this.dispatch({ type: 'VALIDATING_UPLOAD', requestId });

    const validation = validateImageFile(file);
    if (!validation.ok) {
      this.revokeLater(previousUrl);
      this.dispatch({ type: 'UPLOAD_ERROR', message: validation.message ?? 'Choose a supported PNG or JPEG.' });
      return;
    }

    try {
      const metadata = await readImageMetadata(file);
      this.revokeLater(previousUrl);
      const sourceImage: SourceImage = {
        id: `${requestId}`,
        fileName: file.name,
        mimeType: file.type,
        sizeBytes: file.size,
        width: metadata.width,
        height: metadata.height,
        hasTransparency: metadata.hasTransparency,
        objectUrl: URL.createObjectURL(file),
        createdAt: Date.now(),
      };
      this.dispatch({ type: 'UPLOAD_ACCEPTED', sourceImage });
      await this.vectorize(file, sourceImage, requestId);
    } catch (error) {
      this.revokeLater(previousUrl);
      this.dispatch({ type: 'UPLOAD_ERROR', message: error instanceof Error ? error.message : 'This image could not be read. Try another PNG or JPEG.' });
    }
  }

  private async vectorize(file: File, sourceImage: SourceImage, requestId: number): Promise<void> {
    this.dispatch({ type: 'VECTORIZING', startedAt: performance.now(), requestId });
    const bytes = await file.arrayBuffer();
    const worker = this.getWorker();
    worker.postMessage({ type: 'VECTORIZE', requestId, fileName: file.name, mimeType: file.type, bytes }, [bytes]);
  }

  private getWorker(): Worker {
    this.worker?.terminate();
    this.worker = new Worker('/vectorization/worker.js', { type: 'module' });
    this.worker.addEventListener('message', (event: MessageEvent<VectorizeWorkerMessage>) => {
      const message = event.data;
      if (message.requestId !== this.session.requestId) return;
      if (message.type === 'VECTORIZE_SUCCESS') {
        const validation = validateSvgText(message.svgText);
        if (!validation.ok) {
          this.dispatch({ type: 'VECTORIZATION_ERROR', requestId: message.requestId, completedAt: performance.now(), message: validation.message ?? 'Generated SVG is invalid.' });
          return;
        }
        this.dispatch({
          type: 'PREVIEW_READY',
          requestId: message.requestId,
          completedAt: performance.now(),
          result: {
            sourceImageId: this.session.currentSourceImage?.id ?? `${message.requestId}`,
            svgText: message.svgText,
            downloadFileName: svgFileNameFromSource(this.session.currentSourceImage?.fileName ?? 'vectorized-image'),
            qualitySummary: `${message.qualitySummary} Runtime: ${message.wasmSource}.`,
            generatedAt: Date.now(),
            durationMs: message.durationMs,
            status: 'valid',
          },
        });
      } else {
        this.dispatch({ type: 'VECTORIZATION_ERROR', requestId: message.requestId, completedAt: performance.now(), message: message.message });
      }
    });
    return this.worker;
  }

  private handleDownload(): void {
    const result = this.session.currentResult;
    if (!result) return;
    downloadSvg(result.svgText, result.downloadFileName);
    this.dispatch({ type: 'DOWNLOADED' });
  }

  private revokeLater(url?: string): void {
    if (!url || this.staleObjectUrls.has(url)) return;
    this.staleObjectUrls.add(url);
    window.setTimeout(() => {
      URL.revokeObjectURL(url);
      this.staleObjectUrls.delete(url);
    }, 500);
  }
}
