import type { ConversionSession } from '../app/state';
import { trustedSvgDataUrl } from '../vectorization/svg-validation';

export function renderPreviewPanel(host: HTMLElement, session: ConversionSession): void {
  const source = session.currentSourceImage;
  const result = session.currentResult;
  const sourceMarkup = source
    ? `<figure class="preview-card source-card">
        <figcaption>Source raster <span>${source.width}×${source.height}</span></figcaption>
        <img src="${source.objectUrl}" alt="Uploaded source image named ${escapeHtml(source.fileName)}" />
      </figure>`
    : `<figure class="preview-card empty-card"><figcaption>Source raster</figcaption><div class="empty-preview">No image selected yet</div></figure>`;

  const resultMarkup = result
    ? `<figure class="preview-card vector-card">
        <figcaption>Vector SVG <span>${escapeHtml(result.downloadFileName)}</span></figcaption>
        <img src="${trustedSvgDataUrl(result.svgText)}" alt="Vectorized SVG preview" data-testid="svg-preview" />
      </figure>`
    : `<figure class="preview-card empty-card"><figcaption>Vector SVG</figcaption><div class="empty-preview">${session.state === 'vectorizing' ? 'Tracing…' : 'Preview appears here'}</div></figure>`;

  host.innerHTML = `
    <section class="preview-shell" aria-labelledby="preview-title">
      <div class="section-heading">
        <p class="eyebrow">Comparison bench</p>
        <h2 id="preview-title">Source against vector output</h2>
      </div>
      <div class="preview-grid">
        ${sourceMarkup}
        ${resultMarkup}
      </div>
    </section>
  `;
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
