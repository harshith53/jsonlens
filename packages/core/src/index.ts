/**
 * @jsonlens/core — framework-free JSON inspection engine.
 *
 * MUST stay free of React/DOM imports (enforced by the eslint rule).
 * Public entry: re-exports the v1 engine modules.
 */
export const CORE_VERSION = "0.1.0" as const;

export type {
  JsonType,
  JsonNode,
  ParsedDocument,
  VisibleRow,
  SearchMode,
  SearchState,
  LensState,
} from "./types.js";

export type { Store } from "./store.js";
export { createStore } from "./store.js";

export type { LoadOptions } from "./parser.js";
export { load, loadSync } from "./parser.js";

export {
  isExpandable,
  childrenOf,
  ancestorsOf,
  revealPath,
  nextVisible,
  prevVisible,
} from "./tree.js";

export { flatten } from "./flatten.js";

export { search } from "./search.js";

export { copyPath, copyValue, reconstruct } from "./clipboard.js";

export type { Shortcut, Keymap, KeyEventLike } from "./keyboard.js";
export { createKeymap, defaultKeymap, DEFAULT_SHORTCUTS } from "./keyboard.js";

export type { RenderCtx } from "./virtual.js";
export { estimateRowHeight, DEFAULT_RENDER_CTX } from "./virtual.js";

export type { LensOptions, LensController } from "./lens.js";
export { createLens } from "./lens.js";
