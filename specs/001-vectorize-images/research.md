# Phase 0 Research: Image Vectorization

## Decision: Build as a static Bun-powered browser application

**Rationale**: The user explicitly requires Bun and a static build with no server. Bun can manage dependencies, run scripts/tests, and produce browser-ready static assets. A static deployment also aligns with the privacy expectation that user images are not uploaded to any backend.

**Alternatives considered**:

- Server-rendered or server-processed app: Rejected because the user requires no server and browser-local vectorization.
- Traditional Node-based toolchain: Rejected because the user specified Bun.

## Decision: Perform vectorization with WebAssembly in the browser

**Rationale**: WebAssembly is appropriate for CPU-heavy image tracing/vectorization while still running locally in the browser. A WASM vectorization module can generate SVG paths from raster input without sending image data off-device.

**Alternatives considered**:

- Pure JavaScript vector tracing: Simpler integration but less likely to meet high-quality/performance expectations.
- Remote conversion service: Rejected because the app must have no server and must do vectorization in-browser.

## Decision: Run vectorization work inside a Web Worker

**Rationale**: Image vectorization can be CPU-intensive. Running it in a worker prevents the UI from freezing, allows clear processing progress/status, and keeps interactions such as replacing files or reading error states responsive.

**Alternatives considered**:

- Main-thread WASM execution: Simpler but risks a poor user experience on larger images.
- Multiple concurrent workers: Deferred for v1 because the workflow only requires one current conversion session.

## Decision: Keep all source and generated data temporary in memory

**Rationale**: The feature does not require accounts, saved projects, history, or persistence. Temporary browser-session state reduces privacy risk, avoids storage quota concerns, and keeps scope tight.

**Alternatives considered**:

- Local browser persistence: Useful for history, but outside initial scope and adds privacy/cleanup concerns.
- Cloud persistence: Rejected because the application is static and no-server.

## Decision: Support PNG and JPEG in v1, with clear validation and guidance

**Rationale**: The specification requires common raster formats including PNG and JPEG. Restricting v1 support to these formats keeps validation testable while covering most user uploads. Other formats can be added later.

**Alternatives considered**:

- Support every browser-decodable image format: Broader UX but harder to guarantee consistent vectorization behavior.
- SVG input support: Not needed for raster-to-vector conversion and could introduce unsafe input risks.

## Decision: Validate generated SVG before enabling download

**Rationale**: Success criteria require downloaded SVG files to open correctly in common viewers/tools. The app should not offer download until a non-empty, well-formed SVG result exists.

**Alternatives considered**:

- Always download whatever conversion returns: Simpler, but fails user expectations when conversion produces empty or invalid output.
- Require manual user confirmation of validity: Burdens users and does not guarantee tool compatibility.
