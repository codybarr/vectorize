import { escapeXml } from './svg-validation';
import { loadVectorWasm } from './wasm-loader';

export interface VectorizeInput {
  fileName: string;
  mimeType: string;
  bytes: ArrayBuffer;
}

export interface VectorizeOutput {
  svgText: string;
  qualitySummary: string;
  durationMs: number;
  wasmSource: string;
}

interface Swatch {
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  alpha: number;
}

interface RasterSample {
  width: number;
  height: number;
  data: Uint8ClampedArray;
  scaleX: number;
  scaleY: number;
}

export async function vectorizeImage(input: VectorizeInput): Promise<VectorizeOutput> {
  const started = performance.now();
  const wasm = await loadVectorWasm();
  const blob = new Blob([input.bytes], { type: input.mimeType });
  const bitmap = await createImageBitmap(blob).catch(() => null);
  if (!bitmap) throw new Error('This image could not be decoded for vectorization. Try another PNG or JPEG.');

  try {
    const svgText = rasterToSvg(bitmap, input.fileName, wasm);
    const durationMs = Math.round(performance.now() - started);
    return {
      svgText,
      durationMs,
      wasmSource: wasm.source,
      qualitySummary: summarize(bitmap.width, bitmap.height, durationMs),
    };
  } finally {
    bitmap.close();
  }
}

function rasterToSvg(bitmap: ImageBitmap, fileName: string, wasm: Awaited<ReturnType<typeof loadVectorWasm>>): string {
  const sample = readRaster(bitmap);
  const paths = logoLikeTrace(sample) ?? colorCellTrace(sample, wasm);

  const title = escapeXml(fileName.replace(/\.[^.]+$/, '') || 'Vectorized image');
  return `<svg xmlns="http://www.w3.org/2000/svg" role="img" viewBox="0 0 ${bitmap.width} ${bitmap.height}" width="${bitmap.width}" height="${bitmap.height}">
  <title>${title}</title>
  <desc>Browser-local vectorization generated with WebAssembly runtime: ${escapeXml(wasm.source)}.</desc>
  <rect width="100%" height="100%" fill="transparent"/>
  <g shape-rendering="crispEdges">
  ${paths || '<path fill="none" d="M0 0"/>'}
  </g>
</svg>`;
}

function readRaster(bitmap: ImageBitmap): RasterSample {
  // Trace at native resolution for ordinary logos. Downscale only very large images so
  // a poster-sized JPG cannot produce a browser-melting, multi-million-command SVG.
  const maxTracePixels = 2_500_000;
  const shrink = Math.min(1, Math.sqrt(maxTracePixels / Math.max(1, bitmap.width * bitmap.height)));
  const width = Math.max(1, Math.round(bitmap.width * shrink));
  const height = Math.max(1, Math.round(bitmap.height * shrink));
  const canvas = new OffscreenCanvas(width, height);
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) throw new Error('Your browser could not prepare the image canvas. Try another browser with WebAssembly support.');

  ctx.imageSmoothingEnabled = shrink < 1;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(bitmap, 0, 0, width, height);
  return {
    width,
    height,
    data: ctx.getImageData(0, 0, width, height).data,
    scaleX: bitmap.width / width,
    scaleY: bitmap.height / height,
  };
}

function logoLikeTrace(sample: RasterSample): string | null {
  const { data, width, height } = sample;
  const histogram = new Array<number>(256).fill(0);
  let opaquePixels = 0;
  let borderLumTotal = 0;
  let borderCount = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      if (data[i + 3] < 18) continue;
      const lum = luminance(data[i], data[i + 1], data[i + 2]);
      histogram[lum] += 1;
      opaquePixels += 1;
      if (x === 0 || y === 0 || x === width - 1 || y === height - 1) {
        borderLumTotal += lum;
        borderCount += 1;
      }
    }
  }

  if (!opaquePixels || !borderCount) return null;
  const borderLum = borderLumTotal / borderCount;
  const threshold = otsuThreshold(histogram, opaquePixels);
  const darkOnLight = borderLum >= 128;
  let foregroundCount = 0;
  let strongForegroundCount = 0;
  let fgR = 0;
  let fgG = 0;
  let fgB = 0;

  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3] < 18) continue;
    const lum = luminance(data[i], data[i + 1], data[i + 2]);
    const foreground = darkOnLight ? lum < threshold : lum > threshold;
    if (!foreground) continue;
    foregroundCount += 1;
    const strong = darkOnLight ? lum < threshold - 24 : lum > threshold + 24;
    if (strong) {
      strongForegroundCount += 1;
      fgR += data[i];
      fgG += data[i + 1];
      fgB += data[i + 2];
    }
  }

  const foregroundRatio = foregroundCount / opaquePixels;
  if (foregroundRatio < 0.002 || foregroundRatio > 0.65 || strongForegroundCount < 8) return null;

  const fgColor = `#${hex(Math.round(fgR / strongForegroundCount))}${hex(Math.round(fgG / strongForegroundCount))}${hex(Math.round(fgB / strongForegroundCount))}`;
  const maxContrast = darkOnLight ? Math.max(1, borderLum) : Math.max(1, 255 - borderLum);
  const pathsByOpacity = new Map<number, string[]>();
  const minOpacity = 0.08;

  for (let y = 0; y < height; y++) {
    let runStart = -1;
    let runOpacity = 0;
    for (let x = 0; x <= width; x++) {
      let opacity = 0;
      if (x < width) {
        const i = (y * width + x) * 4;
        if (data[i + 3] >= 18) {
          const lum = luminance(data[i], data[i + 1], data[i + 2]);
          const contrast = darkOnLight ? borderLum - lum : lum - borderLum;
          opacity = Math.max(0, Math.min(1, contrast / maxContrast));
          opacity = opacity >= minOpacity ? Math.max(minOpacity, Math.round(opacity * 16) / 16) : 0;
        }
      }

      if (opacity === runOpacity) continue;
      if (runOpacity > 0 && runStart >= 0) addRun(pathsByOpacity, sample, runOpacity, runStart, y, x - runStart, 1);
      runStart = opacity > 0 ? x : -1;
      runOpacity = opacity;
    }
  }

  return [...pathsByOpacity.entries()]
    .sort(([a], [b]) => a - b)
    .map(([opacity, segments]) => `<path fill="${fgColor}" fill-opacity="${round(opacity)}" d="${segments.join(' ')}"/>`)
    .join('\n  ');
}

function colorCellTrace(sample: RasterSample, wasm: Awaited<ReturnType<typeof loadVectorWasm>>): string {
  const targetCols = Math.min(sample.width, Math.max(96, Math.ceil(sample.width / 3)));
  const cellW = sample.width / targetCols;
  const targetRows = Math.min(sample.height, Math.max(64, Math.ceil(sample.height / cellW)));
  const swatches = new Map<string, Swatch[]>();

  for (let y = 0; y < targetRows; y++) {
    for (let x = 0; x < targetCols; x++) {
      const sourceX = Math.min(sample.width - 1, Math.floor((x + 0.5) * sample.width / targetCols));
      const sourceY = Math.min(sample.height - 1, Math.floor((y + 0.5) * sample.height / targetRows));
      const i = (sourceY * sample.width + sourceX) * 4;
      const alpha = sample.data[i + 3];
      if (alpha < 18) continue;
      const r = wasm.quantize(sample.data[i]);
      const g = wasm.quantize(sample.data[i + 1]);
      const b = wasm.quantize(sample.data[i + 2]);
      const color = `#${hex(r)}${hex(g)}${hex(b)}`;
      const key = `${color}:${Math.round(alpha / 32)}`;
      const list = swatches.get(key) ?? [];
      list.push({
        x: round(x * (sample.scaleX * sample.width / targetCols)),
        y: round(y * (sample.scaleY * sample.height / targetRows)),
        width: Math.ceil(sample.scaleX * sample.width / targetCols + 0.75),
        height: Math.ceil(sample.scaleY * sample.height / targetRows + 0.75),
        color,
        alpha,
      });
      swatches.set(key, list);
    }
  }

  return [...swatches.entries()].map(([key, cells]) => {
    const [color] = key.split(':');
    const opacity = Math.min(1, Math.max(0.08, cells[0].alpha / 255));
    const d = cells.map((c) => `M${c.x} ${c.y}h${c.width}v${c.height}h-${c.width}z`).join(' ');
    return `<path fill="${color}" fill-opacity="${round(opacity)}" d="${d}"/>`;
  }).join('\n  ');
}

function addRun(pathsByOpacity: Map<number, string[]>, sample: RasterSample, opacity: number, x: number, y: number, width: number, height: number): void {
  const segments = pathsByOpacity.get(opacity) ?? [];
  segments.push(`M${round(x * sample.scaleX)} ${round(y * sample.scaleY)}h${round(width * sample.scaleX)}v${round(height * sample.scaleY)}h-${round(width * sample.scaleX)}z`);
  pathsByOpacity.set(opacity, segments);
}

function luminance(r: number, g: number, b: number): number {
  return Math.round(0.2126 * r + 0.7152 * g + 0.0722 * b);
}

function otsuThreshold(histogram: number[], total: number): number {
  let sum = 0;
  for (let i = 0; i < histogram.length; i++) sum += i * histogram[i];

  let backgroundWeight = 0;
  let backgroundSum = 0;
  let bestVariance = -1;
  let bestThreshold = 128;

  for (let threshold = 0; threshold < histogram.length; threshold++) {
    backgroundWeight += histogram[threshold];
    if (backgroundWeight === 0) continue;
    const foregroundWeight = total - backgroundWeight;
    if (foregroundWeight === 0) break;

    backgroundSum += threshold * histogram[threshold];
    const backgroundMean = backgroundSum / backgroundWeight;
    const foregroundMean = (sum - backgroundSum) / foregroundWeight;
    const variance = backgroundWeight * foregroundWeight * (backgroundMean - foregroundMean) ** 2;
    if (variance > bestVariance) {
      bestVariance = variance;
      bestThreshold = threshold;
    }
  }

  return bestThreshold;
}

function hex(value: number): string {
  return Math.max(0, Math.min(255, value)).toString(16).padStart(2, '0');
}

function round(value: number): number {
  return Math.round(value * 100) / 100;
}

function summarize(width: number, height: number, durationMs: number): string {
  const megapixels = (width * height) / 1_000_000;
  const density = megapixels > 3 ? 'large, detail-rich' : megapixels > 1 ? 'medium-detail' : 'compact';
  return `${density} image traced into layered SVG shapes in ${durationMs}ms.`;
}
