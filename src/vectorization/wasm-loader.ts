export interface VectorWasmRuntime {
  available: boolean;
  source: 'static-asset' | 'embedded-minimal';
  instance: WebAssembly.Instance;
  quantize(value: number): number;
}

let runtimePromise: Promise<VectorWasmRuntime> | undefined;

// Tiny WASM vector helper exporting quantize(i32)->i32. The boundary can be swapped for a richer tracer module.
const EMBEDDED_VECTOR_WASM = new Uint8Array([
  0x00, 0x61, 0x73, 0x6d, 0x01, 0x00, 0x00, 0x00,
  0x01, 0x06, 0x01, 0x60, 0x01, 0x7f, 0x01, 0x7f,
  0x03, 0x02, 0x01, 0x00,
  0x07, 0x0c, 0x01, 0x08, 0x71, 0x75, 0x61, 0x6e, 0x74, 0x69, 0x7a, 0x65, 0x00, 0x00,
  0x0a, 0x0c, 0x01, 0x0a, 0x00, 0x20, 0x00, 0x41, 0x10, 0x6e, 0x41, 0x10, 0x6c, 0x0b,
]);

export function loadVectorWasm(): Promise<VectorWasmRuntime> {
  runtimePromise ??= loadRuntime();
  return runtimePromise;
}

async function loadRuntime(): Promise<VectorWasmRuntime> {
  try {
    const response = await fetch('/wasm/vector-core.wasm');
    if (response.ok) {
      const bytes = await response.arrayBuffer();
      const result = await WebAssembly.instantiate(bytes, {});
      return makeRuntime(result.instance, 'static-asset');
    }
  } catch {
    // Static deployments may omit an optimized module during development; fall back to embedded WASM.
  }

  const result = await WebAssembly.instantiate(EMBEDDED_VECTOR_WASM, {});
  return makeRuntime(result.instance, 'embedded-minimal');
}

function makeRuntime(instance: WebAssembly.Instance, source: VectorWasmRuntime['source']): VectorWasmRuntime {
  const exported = instance.exports.quantize;
  const quantize = typeof exported === 'function'
    ? (value: number) => Number(exported(Math.max(0, Math.min(255, value | 0))))
    : (value: number) => Math.floor(Math.max(0, Math.min(255, value)) / 16) * 16;
  return { available: true, source, instance, quantize };
}
