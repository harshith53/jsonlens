<div align="center">

# 🔍 JSONLens

### The developer-first JSON inspection framework for modern web apps

**Not another JSON viewer — a headless, virtualized, themeable engine for making JSON _searchable, navigable, and explainable_ at any scale.**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178c6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-18%20%7C%2019-61dafb.svg)](https://react.dev/)
[![Tests](https://img.shields.io/badge/tests-92%20passing-brightgreen.svg)](#)
[![Status](https://img.shields.io/badge/status-v1%20feature--complete-orange.svg)](./ROADMAP.md)

[Quick Start](#-quick-start) · [Features](#-features) · [Props](./docs/PROPS.md) · [Architecture](./docs/HLD.md) · [Roadmap](#-whats-next) · [Playground](#-playground)

</div>

---

## Why JSONLens?

Most JSON viewers solve exactly one problem: render a tree. They fall over the moment the document is
large, the UI needs to match your design system, or you want to _search, diff, or extend_ what's shown.

JSONLens is built like the tools you already trust — **a headless core (`@jsonlens/core`) with zero
React or DOM dependencies**, and thin framework adapters on top. Think **TanStack Table for data grids**
or **Monaco for code**, but for JSON inspection.

```tsx
import { JsonLens } from "@jsonlens/react";

<JsonLens data={hugeJson} theme="dracula" defaultExpandDepth={3} />;
```

That's a virtualized, searchable, keyboard-navigable, themeable JSON tree — in one line.

---

## ✨ Features

|                              |                                                                                     |
| ---------------------------- | ----------------------------------------------------------------------------------- |
| ⚡ **Virtualized rendering** | Only on-screen rows are mounted. Smooth from 10 nodes to 1,000,000.                 |
| 📏 **Variable row heights**  | Wrapped strings and rich values measured correctly — not a fixed-height hack.       |
| 🎨 **Themeable**             | 4 built-in themes (GitHub, Dracula, Nord, Tokyo Night) + full CSS-variable theming. |
| 🔎 **Powerful search**       | Keys / values / regex, match reveal, highlight, `n/total` stepping, ⌘F.             |
| ⌨️ **Keyboard-first**        | Arrow nav, expand/collapse, ⌘C copy value, ⌘⇧C copy JSONPath — remappable registry. |
| 🧭 **RFC 9535 JSONPaths**    | Copied paths paste straight into `jq` and JSONPath tools.                           |
| 🧩 **Headless core**         | `@jsonlens/core` has zero React/DOM imports (enforced in CI). Bring your own UI.    |
| ♿ **Accessible**            | WAI-ARIA tree pattern: `role`, `aria-expanded/level/posinset/setsize`.              |
| 🛠️ **Deeply configurable**   | Depth, indent, icon style, type badges, key quoting, string truncation, and more.   |
| 📦 **Ships dual ESM + CJS**  | Typed, tree-shakeable, works in any bundler.                                        |

See the full **[props reference →](./docs/PROPS.md)**

---

## 📊 How it compares

| Feature                                | react-json-view-lite | @uiw/react-json-view | JSONEditor | **JSONLens** |
| -------------------------------------- | :------------------: | :------------------: | :--------: | :----------: |
| Tree view                              |          ✅          |          ✅          |     ✅     |      ✅      |
| Themes                                 |          ❌          |          ✅          |     ✅     |      ✅      |
| Advanced search                        |          ❌          |        Basic         |     ✅     |      ⭐      |
| **Virtualization**                     |          ❌          |          ❌          |     ❌     |    ⭐⭐⭐    |
| **Variable-height rows**               |          ❌          |          ❌          |     ❌     |    ⭐⭐⭐    |
| **Headless / framework-agnostic core** |          ❌          |          ❌          |     ❌     |    ⭐⭐⭐    |
| **JSONPath (RFC 9535)**                |          ❌          |          ❌          |     ❌     |    ⭐⭐⭐    |
| Keyboard shortcuts                     |        Basic         |        Basic         |    Some    |    ⭐⭐⭐    |
| Diff / Plugins / Smart renderers       |          ❌          |          ❌          |     ❌     |  🔜 (v2–v3)  |

---

## 🚀 Quick Start

```bash
npm install @jsonlens/react
# or: pnpm add @jsonlens/react   ·   yarn add @jsonlens/react
```

```tsx
import { JsonLens } from "@jsonlens/react";

export function App() {
  return (
    <JsonLens
      data={{ name: "Ada", roles: ["admin"], active: true }}
      theme="tokyo-night"
      height={500}
      defaultExpandDepth={2}
      displayDataTypes
      onSelect={(node) => console.log(node?.path)}
    />
  );
}
```

### Headless (no React) usage

```ts
import { load, flatten, search } from "@jsonlens/core";

const doc = await load(myJson); // flat, addressable document
const rows = flatten(doc, new Set(["$"])); // visible rows for a given expand-state
const hits = search(doc, "error", "values"); // matching node ids, in document order
```

---

## 🎨 Theming

Themes are just maps of CSS variables — switch instantly, no re-parse:

```tsx
<JsonLens data={data} theme="nord" />
```

Or bring your own palette via `style` / `className`:

```css
.my-lens {
  --jsonlens-key: #7aa2f7;
  --jsonlens-string: #9ece6a;
  --jsonlens-selection: rgba(122, 162, 247, 0.25);
}
```

---

## 🧠 Architecture

```
                       JSON
                        │
             ┌──────────▼───────────┐
             │    @jsonlens/core    │   pure TypeScript · no React · no DOM
             │  parse · tree · flatten
             │  virtual · search · store
             │  clipboard · keyboard │
             └──────────┬───────────┘
                        │  subscribable store
        ┌───────────────┼─────────────────┐
        ▼               ▼                 ▼
  @jsonlens/react   (vue*)           (svelte*)      *planned
```

- **Core is a subscribable store**, not an imperative API — every adapter wraps it with native
  reactivity (React via `useSyncExternalStore`).
- **Flat node map** (`Map<id, JsonNode>`) with id references — O(1) lookup, worker-friendly, diff-ready.
- Deep dive: **[High-Level Design](./docs/HLD.md)** · **[Low-Level Design](./docs/LLD.md)** ·
  **[Phase logs](./docs/)**

---

## 📦 Packages

| Package                                 | Description                                                                                 |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `@jsonlens/core`                        | Framework-free engine (parser, tree, flatten, virtualization, search, clipboard, keyboard). |
| `@jsonlens/react`                       | React adapter + components (`<JsonLens>`, `<Tree>`, `<Node>`, hooks).                       |
| `@jsonlens/themes`                      | CSS-variable theme token sets.                                                              |
| `@jsonlens/utils`                       | Shared internals.                                                                           |
| `@jsonlens/icons` · `@jsonlens/plugins` | Reserved for upcoming releases.                                                             |

---

## 🕹️ Playground

An interactive props-panel playground (Next.js) ships in the repo — every prop is a live control, with
generated code and an editable JSON view.

```bash
git clone https://github.com/harshith53/jsonlens.git && cd jsonlens
pnpm install
cd apps/playground && pnpm dev     # → http://localhost:3100
```

---

## 🗺️ What's next

JSONLens is developed in milestones. **v1 (the core viewer) is feature-complete.**

**✅ v1 — Core Viewer** _(shipped surface)_
Tree · virtualization · variable-height rows · themes · search · copy · keyboard nav · rich props.

**🔜 v2 — Inspection & Navigation**
Inspector panel · breadcrumb · outline · tabs · raw/YAML views · context menu · fuzzy + full JSONPath search · docs site.

**🔜 v3 — Extensibility & Diff**
Plugin API · smart renderers (URL, JWT, timestamp, image…) · **JSON diff** (added/removed/changed/moved) · minimap · bookmarks.

**🔜 v4 — Intelligence**
JSON Schema generator · TypeScript & Zod codegen · AI Explain / Summary (with redaction) · time-travel diff · observability mode (Kubernetes, OpenTelemetry, audit logs).

**Ecosystem (later):** Vue / Svelte / Angular adapters · VS Code extension · Chrome DevTools panel.

Full plan with acceptance gates: **[ROADMAP.md](./ROADMAP.md)**

---

## 🎯 Built for

Observability platforms · Cloud & Kubernetes dashboards · API testing tools · GraphQL explorers · admin
panels · security platforms · internal developer platforms · browser dev tools. Anywhere JSON needs to
be more than a blob of text.

---

## 🤝 Contributing

Contributions welcome. The repo is a pnpm + Turborepo monorepo:

```bash
pnpm install
pnpm build        # build all packages (dependency-ordered, cached)
pnpm test         # run the test suite
pnpm typecheck    # strict TypeScript
pnpm lint         # ESLint (incl. the "core stays framework-free" guardrail)
pnpm format       # Prettier
```

New to the codebase? Start with **[docs/PHASE-0-FOUNDATION.md](./docs/PHASE-0-FOUNDATION.md)** — it
explains the monorepo tooling and conventions from scratch.

---

## 📄 License

[MIT](./LICENSE) © JSONLens contributors.

A permissive license — free to use in commercial and enterprise products, no copyleft obligations.

<div align="center">

**If JSONLens helps you, consider giving it a ⭐ — it helps others find it.**

</div>
