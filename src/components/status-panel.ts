import type { ConversionSession } from '../app/state';

export function renderStatusPanel(host: HTMLElement, session: ConversionSession): void {
  const status = statusCopy(session);
  host.innerHTML = `
    <section class="panel status-panel" aria-labelledby="status-title">
      <div class="status-orb" data-state="${session.state}" aria-hidden="true"></div>
      <div>
        <p class="eyebrow">Vectorize status</p>
        <h2 id="status-title">${status.title}</h2>
        <p class="status-message" role="status" aria-live="polite">${status.message}</p>
        ${session.currentResult?.durationMs ? `<p class="metric">Completed in ${session.currentResult.durationMs}ms</p>` : ''}
      </div>
    </section>
  `;
}

function statusCopy(session: ConversionSession): { title: string; message: string } {
  switch (session.state) {
    case 'idle':
      return { title: 'Awaiting raw material', message: 'Pick a PNG or JPEG to begin browser-local vectorization.' };
    case 'validating_upload':
      return { title: 'Inspecting image', message: session.message ?? 'Checking format, size, and dimensions.' };
    case 'ready_to_vectorize':
      return { title: 'Image accepted', message: session.message ?? 'Ready to trace shapes.' };
    case 'vectorizing':
      return { title: 'Tracing vectors', message: session.message ?? 'The worker is drawing paths while the UI stays alive.' };
    case 'preview_ready':
      return { title: 'SVG preview ready', message: session.currentResult?.qualitySummary ?? session.message ?? 'Review the generated result.' };
    case 'downloaded':
      return { title: 'SVG downloaded', message: session.message ?? 'Your vector file is ready to use.' };
    case 'upload_error':
      return { title: 'Upload needs attention', message: session.errorMessage ?? 'Choose a supported PNG or JPEG.' };
    case 'vectorization_error':
      return { title: 'Vectorization failed', message: session.errorMessage ?? 'Try a simpler, smaller, or higher-contrast image.' };
  }
}
