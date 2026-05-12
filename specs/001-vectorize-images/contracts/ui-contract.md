# UI Contract: Image Vectorization Application

## Scope

This contract defines the externally visible behavior of the static browser application. There are no server endpoints or remote APIs for this feature.

## Primary Workflow Contract

1. Visitor opens the application.
2. Application shows supported file guidance and an upload control.
3. Visitor selects a PNG or JPEG image from their device.
4. Application validates the file and decodes basic image metadata.
5. Application displays processing state while browser-local vectorization runs.
6. Application displays the generated SVG preview when conversion succeeds.
7. Application enables SVG download only after a valid SVG exists.
8. Visitor downloads the generated SVG.
9. Visitor may replace the image and repeat the workflow.

## UI States

### Idle

- Upload control is available.
- Download action is unavailable.
- Supported file guidance is visible.

### Validating Upload

- Application indicates that the selected file is being checked.
- Download action remains unavailable.

### Upload Error

- Application displays an actionable message explaining why the file cannot be used.
- Upload control remains available for another file.
- Download action remains unavailable.

### Vectorizing

- Application indicates conversion is in progress.
- Download action remains unavailable.
- UI must remain responsive enough for status text and errors to be visible.

### Preview Ready

- Vectorized SVG preview is visible.
- Source image preview or comparison context is visible.
- Download action is available.
- Replace-image action is available.

### Vectorization Error

- Application displays an actionable message explaining conversion failed.
- Upload/replace action is available.
- Download action remains unavailable.

## Validation Message Contract

Validation and processing failures must use plain-language messages for these categories:

- Unsupported file type.
- File cannot be decoded as an image.
- File exceeds published size or dimension limits.
- Vectorization failed.
- Generated SVG is invalid or empty.

Each message must tell the visitor what they can do next, such as choosing a PNG/JPEG, selecting a smaller image, or trying a simpler image.

## Download Contract

- The download control must create a file with an `.svg` extension.
- The downloaded content must match the previewed SVG result.
- Download must not be available before vectorization succeeds and SVG validation passes.
- The suggested filename should be derived from the uploaded filename when possible.

## Privacy Contract

- The application must not require an account for the primary workflow.
- The application must not upload source images or generated SVGs to a server as part of the primary workflow.
- Image data and generated SVG data are temporary browser-session data for v1.
