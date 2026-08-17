# JSONLens — Roadmap

Execution roadmap derived from [jsonlens-plan.md](jsonlens-plan.md) and [TECHNICAL_PLAN.md](TECHNICAL_PLAN.md).

Sequenced by **dependency**, not calendar. Each phase has a hard **acceptance gate** — do not start
the next phase until the gate passes. Product plan's v1–v4 map onto these milestones.

---

## Phase 0 — Foundation _(no product code)_

Bootstrap the monorepo so everything after it builds green.

- pnpm workspace + Turborepo + `tsconfig.base.json`
- tsup build wired for `core` / `react` / `themes` / `utils`
- ESLint (flat) + Prettier + `import/no-restricted` rule: **core cannot import react/DOM**
- Vitest configured
- GitHub Actions CI: build · typecheck · test · size-limit
- Empty packages scaffolded with correct `package.json` (ESM+CJS+`.d.ts`)

**Gate:** `pnpm build && pnpm test && pnpm lint` all green across workspace.

---

## Milestone v1 — Core Viewer _(the shippable differentiator)_

Maps to plan **Version 1**. Split into ordered phases.

### Phase 1 — Engine foundation

- `core/types` — `JsonNode`, `JsonType`, store types
- `core/store` — subscribable pub/sub primitive
- `core/parser` — JSON → flat `Map<id, JsonNode>`, **async interface** (worker-ready)

**Gate:** parse a 100K-node fixture; unit tests on all 6 types + deep nesting pass.

### Phase 2 — Tree + flatten

- `core/tree` — expand/collapse/lazy state, selection, keyboard nav model
- `core/flatten` — tree + expand state → flat visible-row list

**Gate:** expand/collapse mutates visible rows correctly; pure-function unit tests pass.

### Phase 3 — Virtualization + React shell

- `core/virtual` — row-height estimation contract
- `react` — provider + `useSyncExternalStore` bindings
- `<JsonLens>` / `<Tree>` / `<Node>` using `@tanstack/react-virtual` (variable height)

**Gate:** 100K nodes render, only visible rows mounted, variable-height rows correct on scroll.

### Phase 4 — Themes

- `themes` — CSS-variable token sets: **github + dracula** first
- Theme switch wired through React provider

**Gate:** theme swaps live with no re-parse.

### Phase 5 — Search

- `core/search` — indexed key/value substring + regex → node-id results
  _(fuzzy + JSONPath deferred to v2)_
- Tree reveals + highlights matches; Cmd/Ctrl+F opens search

**Gate:** search 100K nodes returns matches, tree scrolls to + highlights them.

### Phase 6 — Copy + keyboard

- `core/clipboard` — copy value / copy JSONPath (RFC 9535)
- `core/keyboard` — shortcut registry
- React wiring: arrows navigate, Enter expand, Backspace collapse, Cmd/Ctrl+Shift+C copy path

**Gate:** all v1 keyboard shortcuts functional.

### Phase 7 — Playground + a11y + benchmark

> **Interim beta shipped early (Phase 3.5):** a minimal `apps/playground` (Next.js 15 App Router) was
> pulled forward so the library can be click-tested in a live browser while core is still in
> development. It consumes the packages' built `dist`. Run tsup watch alongside for live library edits:
> `pnpm --filter @jsonlens/core --filter @jsonlens/react dev`. The full Phase 7 work below (polished
> shadcn UI, a11y audit, benchmark app) is still pending.

- `apps/playground` (next js- shadcn like vercel ) — paste/upload JSON, theme switch, dev harness
- WAI-ARIA Tree pattern: `aria-expanded/level/posinset/setsize` on virtualized rows
- `apps/benchmark` — validate targets; add Web Worker if inline misses budget

**Gate (v1 ship):**

| Nodes     | Target                |
| --------- | --------------------- |
| 1,000     | <10ms render          |
| 10,000    | <25ms                 |
| 100,000   | <80ms                 |
| 1,000,000 | smooth virtual scroll |

Plus: a11y audit passes, docs quickstart written. **→ Publish `@jsonlens/core` + `@jsonlens/react` v0.1.**

---

## Milestone v2 — Inspection & Navigation

Maps to plan **Version 2**. Needs v1 shipped.

- Inspector engine + panel (JSONPath, type, parent/children, size, stats)
- Breadcrumb · Outline panel · Tabs
- Raw view · YAML view
- Context menu
- **Search upgrade:** fuzzy (algorithm chosen — Fuse.js vs custom index) + JSONPath (RFC 9535)
- `apps/docs` (Next.js + MDX) live

**Gate:** inspector + outline navigate 100K-node doc; fuzzy search scales past 10K entries.

---

## Milestone v3 — Extensibility & Diff

Maps to plan **Version 3**. Highest-difficulty milestone — each item is multi-week.

- **Plugin API** — renderers, toolbar, context-menu, search providers, exporters, shortcuts.
  _Decide API-stability guarantees BEFORE first public plugin ships (frozen surface)._
- **Smart renderers** — URL, JWT, timestamp, image, UUID, base64, etc.
- **Diff engine** — added/removed/changed/**moved**. Scope as its own sub-project: array _move_
  detection needs LCS/Myers alignment, not index diff. Study `jsondiffpatch`.
- Minimap · Bookmarks · Performance metrics panel
- First official plugins: jwt · kubernetes · markdown

**Gate:** third-party plugin builds against frozen API; diff correctly reports array moves (not delete+add);
plugin renderer perf safe across 100K rows.

---

## Milestone v4 — Intelligence

Maps to plan **Version 4**. Needs v2 (schema) + v3 (plugins).

- JSON Schema generator (foundation for the rest)
- TypeScript generator · Zod generator (derived from schema, not ad-hoc inference)
- AI Explain · AI Summary — **with redaction/opt-in designed up front** (observability JSON holds
  secrets/PII; do not send raw to LLM)
- Live JSON updates · Time-travel diff
- Observability mode: k8s badges, otel, audit-log renderers

**Gate:** generators round-trip a schema; AI path redacts secrets before egress by default.

---

## Cross-cutting / undated

Not tied to one milestone — pull in when the dependency lands.

- **Web Worker parse/tree-build** — as soon as v1 benchmark demands it.
- **Structural sharing (Immer-style)** — required once History + Diff both exist (v3).
- **`history/` undo/redo** — **unscheduled.** Needs Edit mode first. Decide: fold into a future
  edit-capable version or drop the folder. _(recommend drop until scheduled)_
- **WASM hot paths** (parse/diff/search) — evaluate if pure-TS misses 1M-node budget.
- **Vue / Svelte / Angular adapters** — enabled by the store primitive; build on demand.
- **VS Code / Chrome DevTools extensions** — long-term ecosystem, post-v4.

---

## Snapshot

| Milestone | Theme          | Blocking dep          | Key risk                                 |
| --------- | -------------- | --------------------- | ---------------------------------------- |
| Phase 0   | Foundation     | —                     | none                                     |
| **v1**    | Core viewer    | Phase 0               | variable-height virtualization, 1M parse |
| v2        | Inspection/nav | v1                    | fuzzy search scaling                     |
| v3        | Plugins + diff | v1                    | diff array-move, plugin API freeze       |
| v4        | AI + codegen   | v2 schema, v3 plugins | data sensitivity (redaction)             |
