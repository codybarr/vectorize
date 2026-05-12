# Data Model: Image Vectorization

## Source Image

Represents the raster image selected by the visitor for conversion.

### Fields

- `id`: Temporary session identifier for the selected image.
- `fileName`: Original file name displayed to the visitor and used to derive the SVG download name.
- `mimeType`: Browser-reported media type.
- `sizeBytes`: File size used for validation and guidance.
- `width`: Decoded image width in pixels.
- `height`: Decoded image height in pixels.
- `hasTransparency`: Whether the decoded image contains transparent pixels when detectable.
- `objectUrl`: Temporary browser preview reference for the source image.
- `createdAt`: Time the visitor selected the file.

### Validation Rules

- Must be a supported raster format for v1: PNG or JPEG.
- Must be readable by the browser as an image.
- Must be within the published file size and dimension limits.
- Invalid, corrupted, unsupported, or oversized files must not start vectorization.

## Vectorized Result

Represents the generated SVG output for a source image.

### Fields

- `sourceImageId`: Identifier of the source image used to produce the result.
- `svgText`: Generated SVG document text.
- `downloadFileName`: Suggested SVG filename derived from the source image.
- `qualitySummary`: User-facing note about result characteristics when needed, such as high detail or large output size.
- `generatedAt`: Time vectorization completed.
- `status`: Current result state.
- `errorMessage`: Actionable message when vectorization or validation fails.

### Validation Rules

- SVG text must be non-empty.
- SVG text must represent a valid SVG document.
- Download must remain unavailable until validation succeeds.
- Generated output should preserve recognizable composition and main shapes from the source image.

## Conversion Session

Represents the current browser-only workflow for one visitor.

### Fields

- `currentSourceImage`: The active Source Image, if one has been accepted.
- `currentResult`: The current Vectorized Result, if vectorization has succeeded.
- `state`: Workflow state.
- `startedAt`: Time the current conversion began.
- `completedAt`: Time the current conversion ended, if applicable.

### State Transitions

```text
idle
  -> validating_upload
  -> ready_to_vectorize
  -> vectorizing
  -> preview_ready
  -> downloaded

idle
  -> validating_upload
  -> upload_error

ready_to_vectorize
  -> vectorizing
  -> vectorization_error

preview_ready
  -> validating_upload  # visitor replaces image

vectorization_error
  -> validating_upload  # visitor chooses another file
```

### Rules

- Only one active source image/result pair is managed at a time.
- Selecting a new file clears the prior result and starts a new conversion session.
- Source images and generated SVGs are temporary browser-session data and are not uploaded or persisted.
- Processing, success, and failure states must be visible to the visitor.
