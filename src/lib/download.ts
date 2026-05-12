import { validateSvgText } from '../vectorization/svg-validation';

export function svgFileNameFromSource(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '').trim() || 'vectorized-image';
  const safe = withoutExt.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').replace(/^-+|-+$/g, '') || 'vectorized-image';
  return `${safe}.svg`;
}

export function createSvgBlob(svgText: string): Blob {
  const validation = validateSvgText(svgText);
  if (!validation.ok) throw new Error(validation.message);
  return new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
}

export function downloadSvg(svgText: string, fileName: string): void {
  const blob = createSvgBlob(svgText);
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName.endsWith('.svg') ? fileName : `${fileName}.svg`;
  anchor.rel = 'noopener';
  document.body.append(anchor);
  anchor.click();
  anchor.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
