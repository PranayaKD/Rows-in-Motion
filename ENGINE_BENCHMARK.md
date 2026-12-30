# Phase 1: MySQL WASM Engine Evaluation

Evaluated directly against npm registry metadata and published docs on 2026-12-30.

## Side-by-Side Comparison

| Criterion | `@tdrz/wysql` | `mysql-wasm` |
|---|---|---|
| **npm package** | `@tdrz/wysql` (unscoped `wysql` returns 404) | `mysql-wasm` |
| **Version** | `0.0.1` | `0.4.0` |
| **Last published** | `2026-12-20` | `2026-11-20` |
| **Licence** | `GPL-2.0-only` | `GPL-2.0-only` |
| **Unpacked size** | ~46.8 MB (`46,830,527` bytes) | ~20.8 MB (`20,804,853` bytes) |
| **MySQL base** | Real `mysqld` compiled to WASM (InnoDB, transactions, JSON) | MySQL Community Server 9.7 compiled to WASM |
| **Node requirement** | `>=24` (local Node is `v24.13.0`) | Standard modern Node / Browser |
| **Browser requirement** | WebAssembly threads + `SharedArrayBuffer` | WebAssembly threads + `SharedArrayBuffer` |
| **Required HTTP headers** | `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Embedder-Policy: require-corp` | `Cross-Origin-Opener-Policy: same-origin` & `Cross-Origin-Embedder-Policy: require-corp` |
| **Browser support** | Modern Chrome & Firefox (requires COOP/COEP) | Chrome 92+, Firefox 79+, recent Safari (requires COOP/COEP) |
| **Maturity** | Very early (`0.0.1`) | More mature (`0.4.0`, smaller payload) |

## Recommendation

**Primary candidate: `mysql-wasm` (`0.4.0`)**
- Less than half the unpacked size of `@tdrz/wysql` (20.8 MB vs 46.8 MB), which matters substantially for browser load times and mobile users.
- Further along in release maturity (`0.4.0` vs `0.0.1`).
- Both share the same `GPL-2.0-only` licence and the same Vercel COOP/COEP header requirement for `SharedArrayBuffer`.

**Secondary fallback: `@tdrz/wysql` (`0.0.1`)**
- Clean PGlite-style API (`query`, `exec`). Can be swapped in behind our `MySQLEngine` interface ([src/engine/types.ts](./src/engine/types.ts)) with no UI changes if `mysql-wasm` hits any SQL feature gap.

## Unified Engine Interface
Defined in [src/engine/types.ts](./src/engine/types.ts):
- `init(seedSql?: string): Promise<void>`
- `run(sql: string): Promise<QueryResult[]>`
- `getSchema(): Promise<DatabaseSchema>`
- `reset(): Promise<void>`

## Next Verification Step
Once you approve this selection, **Phase 2** will scaffold the Vite + React + TypeScript app shell with COOP/COEP headers configured in `vite.config.ts` and `vercel.json`, and run live browser tests for DDL, DML, joins, CTEs, window functions, transactions, views, triggers, and stored procedures against the selected engine.
