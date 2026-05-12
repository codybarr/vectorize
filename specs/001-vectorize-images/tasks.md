# Tasks: Image Vectorization

**Input**: Design documents from `/specs/001-vectorize-images/`
**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui-contract.md, quickstart.md

**Tests**: Included because the implementation plan and quickstart define Bun unit tests and browser workflow tests for validation/state utilities and the upload-preview-download workflow.

**Organization**: Tasks are grouped by user story to enable independent implementation and testing of each story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Can run in parallel because it touches different files and has no dependency on incomplete tasks in the same phase
- **[Story]**: Maps implementation tasks to user stories from `spec.md`
- Every task includes exact file paths

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Bun static web application structure, scripts, and baseline assets.

- [X] T001 Create Bun project manifest with dev/build/preview/test/test:e2e scripts in package.json
- [X] T002 Create TypeScript compiler configuration for browser and worker code in tsconfig.json
- [X] T003 Create static application HTML shell with upload root element in index.html
- [X] T004 [P] Create planned source directories in src/app src/components src/vectorization src/lib src/styles
- [X] T005 [P] Create planned test and asset directories in tests/unit tests/e2e public/wasm public/fixtures
- [X] T006 [P] Create global stylesheet entry with base layout tokens in src/styles/app.css
- [X] T007 Create browser application entry that mounts the app root in src/main.ts

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Implement shared state, validation, WASM loading, and worker plumbing required before any user story can be completed.

**⚠️ CRITICAL**: No user story work can begin until this phase is complete.

- [X] T008 Define SourceImage VectorizedResult ConversionSession and workflow state types in src/app/state.ts
- [X] T009 [P] Implement PNG/JPEG file type and size validation helpers in src/lib/file-validation.ts
- [X] T010 [P] Implement browser image metadata decoding helper in src/lib/image-metadata.ts
- [X] T011 [P] Implement SVG document validation helper in src/vectorization/svg-validation.ts
- [X] T012 [P] Implement SVG download blob and filename helpers in src/lib/download.ts
- [X] T013 Implement WASM module loading boundary for static assets in src/vectorization/wasm-loader.ts
- [X] T014 Implement vectorization service wrapper that accepts decoded image input and returns SVG text in src/vectorization/vectorize.ts
- [X] T015 Implement worker message protocol for vectorization requests responses and errors in src/vectorization/worker.ts
- [X] T016 Wire shared conversion session reducer/actions for idle validation vectorizing preview error and downloaded states in src/app/state.ts
- [X] T017 [P] Add unit tests for file validation rules in tests/unit/file-validation.test.ts
- [X] T018 [P] Add unit tests for SVG validation rules in tests/unit/svg-validation.test.ts
- [X] T019 [P] Add unit tests for conversion session state transitions in tests/unit/state.test.ts

**Checkpoint**: Foundation ready; user story implementation can now begin.

---

## Phase 3: User Story 1 - Upload and vectorize an image (Priority: P1) 🎯 MVP

**Goal**: A visitor uploads a supported image and receives a generated vector preview without needing an account or server processing.

**Independent Test**: Upload a supported PNG or JPEG in the browser and confirm validation runs, vectorization starts, processing status appears, and a vector preview is produced; upload an invalid file and confirm an actionable error appears.

### Tests for User Story 1

- [X] T020 [P] [US1] Add browser workflow test for successful upload to vector preview in tests/e2e/upload-vectorize-download.test.ts
- [X] T021 [P] [US1] Add browser workflow test for unsupported and unreadable file errors in tests/e2e/error-states.test.ts

### Implementation for User Story 1

- [X] T022 [P] [US1] Implement upload panel file input supported-format guidance and validation error rendering in src/components/upload-panel.ts
- [X] T023 [P] [US1] Implement processing and failure status display component in src/components/status-panel.ts
- [X] T024 [P] [US1] Implement vector preview rendering for generated SVG output in src/components/preview-panel.ts
- [X] T025 [US1] Implement main application orchestration for upload validation metadata decoding worker dispatch and preview state in src/app/App.ts
- [X] T026 [US1] Connect upload panel status panel preview panel and shared state to the mounted app in src/main.ts
- [X] T027 [US1] Add user-facing styles for upload processing error and preview-ready states in src/styles/app.css
- [X] T028 [US1] Add PNG and JPEG fixture images for manual and browser workflow checks in public/fixtures/sample.png and public/fixtures/sample.jpg

**Checkpoint**: User Story 1 is independently functional and testable as the MVP.

---

## Phase 4: User Story 2 - Compare source and vector preview (Priority: P2)

**Goal**: A visitor can visually inspect the original image alongside the vectorized SVG and understand current processing status.

**Independent Test**: Convert an image and verify the source preview and vector preview are both visible with clear labels; while conversion is running, verify the processing state remains visible and understandable.

### Tests for User Story 2

- [X] T029 [P] [US2] Add browser workflow test for source and vector comparison visibility in tests/e2e/upload-vectorize-download.test.ts
- [X] T030 [P] [US2] Add browser workflow test for visible vectorizing status before preview readiness in tests/e2e/error-states.test.ts

### Implementation for User Story 2

- [X] T031 [P] [US2] Extend preview panel to render labeled source image and vector result comparison in src/components/preview-panel.ts
- [X] T032 [P] [US2] Extend status panel with idle validating vectorizing preview-ready and vectorization-error copy from the UI contract in src/components/status-panel.ts
- [X] T033 [US2] Update app orchestration to preserve source object URL until replacement and revoke stale object URLs in src/app/App.ts
- [X] T034 [US2] Add responsive comparison layout and preview affordances in src/styles/app.css

**Checkpoint**: User Stories 1 and 2 both work independently, with source/result comparison available after conversion.

---

## Phase 5: User Story 3 - Download the generated SVG (Priority: P3)

**Goal**: A visitor downloads the previewed vectorized result as a valid `.svg` file after conversion succeeds.

**Independent Test**: Generate a vector preview, download the SVG, and confirm the downloaded file has an `.svg` extension, matches the previewed SVG, and is unavailable before a valid result exists.

### Tests for User Story 3

- [X] T035 [P] [US3] Add browser workflow test for SVG download after successful vectorization in tests/e2e/upload-vectorize-download.test.ts
- [X] T036 [P] [US3] Add browser workflow test that download is disabled before valid SVG output exists in tests/e2e/error-states.test.ts

### Implementation for User Story 3

- [X] T037 [P] [US3] Implement download panel with disabled enabled and downloaded states in src/components/download-panel.ts
- [X] T038 [US3] Integrate SVG validation and download filename derivation before enabling download in src/app/App.ts
- [X] T039 [US3] Connect download panel to application state and download helper in src/main.ts
- [X] T040 [US3] Add download button styles and disabled-state affordances in src/styles/app.css

**Checkpoint**: All user stories are independently functional: upload/vectorize, compare preview, and download SVG.

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Improve reliability, performance, accessibility, and deployment confidence across all user stories.

- [X] T041 [P] Add accessible labels focus states and live-region announcements for upload status errors preview and download controls in src/components/upload-panel.ts src/components/status-panel.ts src/components/preview-panel.ts src/components/download-panel.ts
- [X] T042 [P] Add security hardening for SVG preview injection and generated SVG download handling in src/vectorization/svg-validation.ts src/components/preview-panel.ts
- [X] T043 Optimize worker lifecycle cancellation and stale-result handling when users replace images quickly in src/app/App.ts src/vectorization/worker.ts
- [X] T044 [P] Add performance timing instrumentation for vectorization duration and slow-conversion messaging in src/app/App.ts src/components/status-panel.ts
- [X] T045 [P] Update quickstart validation notes with final Bun commands and static hosting assumptions in specs/001-vectorize-images/quickstart.md
- [X] T046 Run Bun unit tests browser workflow tests and static production build, then document any remaining manual acceptance notes in specs/001-vectorize-images/quickstart.md

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: No dependencies; can start immediately.
- **Foundational (Phase 2)**: Depends on Setup completion; blocks all user stories.
- **User Story 1 (Phase 3)**: Depends on Foundational completion; MVP slice.
- **User Story 2 (Phase 4)**: Depends on Foundational completion and can be developed after or alongside US1, but final comparison uses US1 conversion output.
- **User Story 3 (Phase 5)**: Depends on Foundational completion and can be developed after or alongside US1, but final download uses US1 conversion output.
- **Polish (Phase 6)**: Depends on completed desired user stories.

### User Story Dependencies

- **US1 Upload and vectorize**: No dependency on other user stories after Foundational; recommended MVP.
- **US2 Compare source and vector preview**: Builds on the same SourceImage and VectorizedResult state; can be independently verified with a generated result.
- **US3 Download generated SVG**: Builds on a valid VectorizedResult; can be independently verified once a generated SVG exists.

### Within Each User Story

- Browser workflow tests should be added before or alongside implementation.
- Shared models and validation live in Foundational tasks.
- UI components can be implemented in parallel when they touch different files.
- App orchestration tasks should happen after component and helper tasks they connect.

---

## Parallel Execution Examples

### User Story 1

```bash
Task: "T020 [US1] Add browser workflow test for successful upload to vector preview in tests/e2e/upload-vectorize-download.test.ts"
Task: "T021 [US1] Add browser workflow test for unsupported and unreadable file errors in tests/e2e/error-states.test.ts"
Task: "T022 [US1] Implement upload panel file input supported-format guidance and validation error rendering in src/components/upload-panel.ts"
Task: "T023 [US1] Implement processing and failure status display component in src/components/status-panel.ts"
Task: "T024 [US1] Implement vector preview rendering for generated SVG output in src/components/preview-panel.ts"
```

### User Story 2

```bash
Task: "T029 [US2] Add browser workflow test for source and vector comparison visibility in tests/e2e/upload-vectorize-download.test.ts"
Task: "T030 [US2] Add browser workflow test for visible vectorizing status before preview readiness in tests/e2e/error-states.test.ts"
Task: "T031 [US2] Extend preview panel to render labeled source image and vector result comparison in src/components/preview-panel.ts"
Task: "T032 [US2] Extend status panel with idle validating vectorizing preview-ready and vectorization-error copy from the UI contract in src/components/status-panel.ts"
```

### User Story 3

```bash
Task: "T035 [US3] Add browser workflow test for SVG download after successful vectorization in tests/e2e/upload-vectorize-download.test.ts"
Task: "T036 [US3] Add browser workflow test that download is disabled before valid SVG output exists in tests/e2e/error-states.test.ts"
Task: "T037 [US3] Implement download panel with disabled enabled and downloaded states in src/components/download-panel.ts"
```

---

## Implementation Strategy

### MVP First (User Story 1 Only)

1. Complete Phase 1: Setup.
2. Complete Phase 2: Foundational.
3. Complete Phase 3: User Story 1.
4. Stop and validate upload validation, in-browser vectorization, processing state, error state, and vector preview.
5. Demo the static browser MVP before adding comparison polish or download behavior.

### Incremental Delivery

1. Setup + Foundational → browser app shell, state, validation, WASM/worker boundary ready.
2. US1 → visitor can upload and see vector preview.
3. US2 → visitor can compare source and vector output with clearer status communication.
4. US3 → visitor can download validated SVG output.
5. Polish → accessibility, security hardening, performance behavior, final quickstart verification.

### Parallel Team Strategy

After Phase 2, separate contributors can work on component/test pairs for US1, US2, and US3. Avoid editing `src/app/App.ts`, `src/main.ts`, and `src/styles/app.css` concurrently without coordination because those files integrate multiple user stories.

---

## Notes

- All image processing must remain browser-local; do not introduce server upload or server conversion tasks.
- WASM assets belong under `public/wasm/` and must be loaded as static build artifacts.
- Use temporary in-memory state only; do not add persistence unless a future spec requires it.
- Each task is designed to be executable by an LLM with the feature documents as context.
