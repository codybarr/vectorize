export interface SvgValidationResult {
  ok: boolean;
  message?: string;
}

const DANGEROUS_SVG_PATTERNS = [
  /<script\b/i,
  /\son\w+\s*=/i,
  /javascript\s*:/i,
  /<foreignObject\b/i,
  /<iframe\b/i,
  /<object\b/i,
  /<embed\b/i,
];

export function validateSvgText(svgText: string): SvgValidationResult {
  const trimmed = svgText.trim();
  if (!trimmed) return { ok: false, message: 'Generated SVG is empty. Try a simpler or higher-contrast image.' };
  if (!/^<svg[\s>]/i.test(trimmed)) return { ok: false, message: 'Generated output is not a valid SVG document.' };
  if (!/<\/svg>\s*$/i.test(trimmed)) return { ok: false, message: 'Generated SVG is incomplete. Try vectorizing again.' };
  if (DANGEROUS_SVG_PATTERNS.some((pattern) => pattern.test(trimmed))) {
    return { ok: false, message: 'Generated SVG contained unsafe markup and was blocked.' };
  }
  return { ok: true };
}

export function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;');
}

export function trustedSvgDataUrl(svgText: string): string {
  const validation = validateSvgText(svgText);
  if (!validation.ok) throw new Error(validation.message);
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svgText)}`;
}
