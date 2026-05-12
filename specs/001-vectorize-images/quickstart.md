# Quickstart: Image Vectorization

## Prerequisites

- Bun installed.
- A modern browser with WebAssembly support.

## Install

```bash
bun install
```

## Development

```bash
bun run dev
```

Open the local development URL shown by the command. Upload a PNG or JPEG image, wait for the vector preview, then download the SVG.

## Unit Tests

```bash
bun test
```

Expected coverage includes file validation, conversion session state transitions, SVG validation, and download filename behavior.

## Browser Workflow Tests

```bash
bun run test:e2e
```

Expected coverage includes:

- Successful upload → vector preview → SVG download.
- Unsupported file error.
- Oversized image error.
- Attempted download before a valid result exists.
- Replacing the current image with a new upload.

## Static Build

```bash
bun run build
```

The build output must be static assets only and must not require a server runtime for image processing.

## Static Preview

```bash
bun run preview
```

Use the preview to confirm that the production build can run the full conversion workflow in the browser with no backend service. The build output is static-only (`dist/index.html`, bundled browser scripts/styles, fixtures, and `dist/wasm/vector-core.wasm`) and can be served by any static host.

## Validation Notes

Last validation run during implementation:

```bash
bun test
bun run test:e2e
bun run build
```

Result: 16 total tests passed, 5 e2e workflow-contract tests passed, and the static build completed successfully.

## Manual Acceptance Checklist

1. Open the static preview in a WebAssembly-capable browser.
2. Upload a supported PNG image.
3. Confirm processing state appears and the UI remains responsive.
4. Confirm an SVG preview appears within the expected time for a typical image.
5. Download the SVG and open it in a common SVG-compatible viewer or design tool.
6. Repeat with a JPEG image.
7. Try an unsupported file and confirm a useful error message appears.
8. Replace the current image and confirm the prior result is cleared.
