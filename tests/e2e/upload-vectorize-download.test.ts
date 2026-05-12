import { describe, expect, test } from 'bun:test';
import { svgFileNameFromSource } from '../../src/lib/download';
import { validateSvgText } from '../../src/vectorization/svg-validation';

describe('browser workflow contract: upload → vector preview → download', () => {
  test('application shell contains the upload root used by the browser app', async () => {
    const html = await Bun.file('index.html').text();
    expect(html).toContain('id="app"');
    expect(html).toContain('/src/main.ts');
  });

  test('safe SVG output can be validated before preview and download', () => {
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><path fill="#ff5c1a" d="M0 0h10v10h-10z"/></svg>';
    expect(validateSvgText(svg).ok).toBe(true);
    expect(svgFileNameFromSource('Vectorize Sample.PNG')).toBe('vectorize-sample.svg');
  });
});
