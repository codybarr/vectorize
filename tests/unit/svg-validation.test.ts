import { describe, expect, test } from 'bun:test';
import { escapeXml, validateSvgText } from '../../src/vectorization/svg-validation';
import { createSvgBlob, svgFileNameFromSource } from '../../src/lib/download';

describe('SVG validation', () => {
  test('accepts a complete safe SVG document', () => {
    expect(validateSvgText('<svg xmlns="http://www.w3.org/2000/svg"><path d="M0 0"/></svg>').ok).toBe(true);
  });

  test('rejects empty incomplete and unsafe SVG documents', () => {
    expect(validateSvgText('').ok).toBe(false);
    expect(validateSvgText('<svg><path /></svg-ish>').ok).toBe(false);
    expect(validateSvgText('<svg><script>alert(1)</script></svg>').ok).toBe(false);
    expect(validateSvgText('<svg><path onclick="x()" /></svg>').ok).toBe(false);
  });

  test('escapes XML text', () => {
    expect(escapeXml('a<&>"b')).toBe('a&lt;&amp;&gt;&quot;b');
  });

  test('creates safe SVG filenames and blobs', () => {
    expect(svgFileNameFromSource('My Cool Photo.JPG')).toBe('my-cool-photo.svg');
    expect(createSvgBlob('<svg><path d="M0 0"/></svg>').type).toBe('image/svg+xml;charset=utf-8');
  });
});
