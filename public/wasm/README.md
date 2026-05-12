# Vector WASM Runtime

`vector-core.wasm` is a tiny static WebAssembly helper used by the browser-only vectorization runtime. It exports `quantize(i32) -> i32`, which the vectorizer calls while reducing raster color samples into SVG shape layers. The boundary is intentionally isolated so a richer optimized tracing module can replace this file without adding a server.
