import type { ConversionSession } from '../app/state';

export interface DownloadPanelOptions {
  onDownload: () => void;
}

export function renderDownloadPanel(host: HTMLElement, session: ConversionSession, options: DownloadPanelOptions): void {
  const ready = Boolean(session.currentResult?.svgText && session.state !== 'vectorization_error');
  host.innerHTML = `
    <section class="panel download-panel" aria-labelledby="download-title">
      <div>
        <p class="eyebrow">Export</p>
        <h2 id="download-title">Download clean SVG</h2>
        <p>${ready ? `Ready as ${escapeHtml(session.currentResult!.downloadFileName)}.` : 'Download unlocks after a valid SVG preview exists.'}</p>
      </div>
      <button class="download-button" data-testid="download-button" ${ready ? '' : 'disabled'} aria-disabled="${ready ? 'false' : 'true'}">
        <span>Download SVG</span>
        <span aria-hidden="true">↧</span>
      </button>
    </section>
  `;
  host.querySelector<HTMLButtonElement>('[data-testid="download-button"]')?.addEventListener('click', options.onDownload);
}

function escapeHtml(value: string): string {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
}
