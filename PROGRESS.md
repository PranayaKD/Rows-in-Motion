# Rows in Motion — Progress Log

Read this file at the start of every session instead of rereading the whole project or PDFs.

## Status
- **Project path**: `AI-Backend-Engineering-Lab/projects/query-trace`
- **Current phase**: Phase 7 (Test & deploy prep) complete — awaiting user's Module 1–26 resources and live Vercel deploy.

## Completed Phases
### Phase 0: Read inputs (approved 2026-12-30)
- Created [CURRICULUM.md](./CURRICULUM.md) and [DATA.md](./DATA.md).

### Phase 1: Engine test (approved 2026-12-30)
- Documented `@tdrz/wysql` v0.0.1 vs `mysql-wasm` v0.4.0 in [ENGINE_BENCHMARK.md](./ENGINE_BENCHMARK.md) and defined `MySQLEngine` in [src/engine/types.ts](./src/engine/types.ts).

### Phase 2: App shell (approved 2026-12-30)
- Scaffolded Vite + React 19 + TypeScript app with COOP/COEP headers (`vite.config.ts`, `vercel.json`), Section 7 palette/dark mode, IBM Plex Sans & Mono, and responsive desktop/mobile layout.

### Phase 3: Practice editor (approved 2026-12-30)
- Added CodeMirror 6 MySQL editor, `ResultGrid`, `SchemaBrowser`, `QueryHistory`, `sqlSplit.ts`, `mysqlErrors.ts`, and Zustand store.

### Phase 4: Visualiser (approved 2026-12-30)
- Added `src/visualiser/logicalOrder.ts` and `src/components/QueryVisualiser.tsx` with logical stage pills, active clause snippet, play/pause/step/speed controls, and unsupported-query reasons.

### Phase 5: Lesson system (approved 2026-12-30)
- Added `src/lessons/types.ts`, `src/lessons/checkResult.ts`, `src/components/LessonViewer.tsx`, and `localStorage` progress support.

### Phase 6: Syllabus structure (updated 2026-12-30)
- Loaded the user's 11-level, 26-module Complete SQL Mastery Syllabus (names & section IDs only; no topic details added yet) into `src/lessons/syllabus.ts`.

### Phase 7: Test and deploy prep (2026-12-30)
- Added Rollup manual chunk splitting (`react`, `codemirror`) in `vite.config.ts`.
- Verified `vercel.json` contains required COOP/COEP headers for `SharedArrayBuffer`.
- Verified Vitest suite (13/13 tests pass) and production build (`tsc && vite build`).

## Remaining (user-driven)
- Provide module-by-module lesson content for Modules 1–26.
- Connect live `mysql-wasm` Web Worker when ready for in-browser query execution.
- Deploy to Vercel from `AI-Backend-Engineering-Lab/projects/query-trace`.
