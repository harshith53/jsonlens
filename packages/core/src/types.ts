/**
 * Foundational data model for JSONLens.
 * See docs/LLD.md §1 for the design rationale (flat map, not nested tree).
 */

/** The six JSON value kinds. `object`/`array` are containers; the rest are leaves. */
export type JsonType = "object" | "array" | "string" | "number" | "boolean" | "null";

/**
 * One value in the document — root, nested object, array element, or primitive.
 * Nodes are stored in a flat `Map<id, JsonNode>`; parent→child links are id
 * references (`childIds`), never nested objects.
 */
export interface JsonNode {
  /** Stable unique id, derived from `path` (see parser §2.3). */
  id: string;
  /** Object key, array index as string ("0"), or "$" for the root. */
  key: string;
  /** Primitive value for leaves; `undefined` for containers. */
  value: unknown;
  /** RFC 9535 JSONPath, e.g. `$.users[0].name`. Doubles as the id. */
  path: string;
  /** Parent node id; `undefined` for the root. */
  parent?: string;
  /** Nesting depth; root = 0. */
  depth: number;
  type: JsonType;
  /** Ids of direct children, in document order. Empty for leaves. */
  childIds: string[];
}

/** The immutable result of parsing one JSON document. */
export interface ParsedDocument {
  /** Every node, addressable in O(1) by id. */
  nodes: Map<string, JsonNode>;
  /** Top-level node id(s). Single root for standard JSON. */
  rootIds: string[];
  /** Total node count. */
  nodeCount: number;
}

/**
 * One row in the flattened, currently-visible view of the tree.
 * Produced by the flatten engine; consumed by virtualization, the React layer,
 * and keyboard navigation. Defined here (shared vocabulary) so `tree` can
 * navigate rows without importing `flatten` (avoids a module cycle).
 */
export interface VisibleRow {
  id: string;
  depth: number;
  node: JsonNode;
  isExpanded: boolean;
  hasChildren: boolean;
  /** 1-based index among siblings (ARIA aria-posinset). */
  posinset: number;
  /** Sibling count (ARIA aria-setsize). */
  setsize: number;
}

/** Search matching mode (v1: substring on keys/values, or regex). */
export type SearchMode = "keys" | "values" | "regex";

/** Search sub-state held in the store. */
export interface SearchState {
  query: string;
  mode: SearchMode;
  /** Matching node ids, in document order. */
  matchIds: string[];
  /** Index into `matchIds` for next/prev navigation; -1 when no matches. */
  activeMatch: number;
}

/**
 * The full application state carried by the store.
 * `doc` is immutable; everything else is interaction state.
 */
export interface LensState {
  doc: ParsedDocument;
  /** Ids of currently expanded container nodes. */
  expandedIds: Set<string>;
  /** Focused/selected node for keyboard nav; `null` when nothing selected. */
  selectedId: string | null;
  search: SearchState;
  /** Active theme name, e.g. "github". */
  theme: string;
}
