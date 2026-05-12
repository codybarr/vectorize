import { MAX_FILE_SIZE_BYTES, formatBytes } from '../lib/file-validation';

export interface UploadPanelOptions {
  state: string;
  errorMessage?: string;
  onFileSelected: (file: File) => void;
}

export function renderUploadPanel(host: HTMLElement, options: UploadPanelOptions): void {
  host.innerHTML = `
    <section class="panel upload-panel" aria-labelledby="upload-title">
      <div class="eyebrow">Static • private • WASM-assisted</div>
      <h1 id="upload-title">Turn pixels into portable SVG metal.</h1>
      <p class="lede">Drop in a PNG or JPEG. Vector Forge traces it locally in your browser, shows the result, and never ships your image to a server.</p>
      <label class="drop-zone" for="image-upload" data-state="${options.state}">
        <span class="drop-glyph" aria-hidden="true">◇</span>
        <span class="drop-title">Choose an image</span>
        <span class="drop-copy">PNG or JPEG • up to ${formatBytes(MAX_FILE_SIZE_BYTES)} • max 4096px per side</span>
        <input id="image-upload" data-testid="file-input" type="file" accept="image/png,image/jpeg" aria-describedby="upload-help upload-error" />
      </label>
      <p id="upload-help" class="fine-print">Tip: strong silhouettes and crisp contrast vectorize best. Muddy photos may become gloriously abstract. That's not a bug; that's the math wearing a beret.</p>
      ${options.errorMessage ? `<p id="upload-error" class="error" role="alert">${escapeHtml(options.errorMessage)}</p>` : '<p id="upload-error" class="sr-only"></p>'}
    </section>
  `;

  const input = host.querySelector<HTMLInputElement>('#image-upload');
  input?.addEventListener('change', () => {
    const file = input.files?.[0];
    if (file) options.onFileSelected(file);
    input.value = '';
  });
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
