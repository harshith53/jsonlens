/**
 * Tree engine — pure functions over `ParsedDocument` + `expandedIds`.
 * No state of its own; all mutation goes through the store. See docs/LLD.md §4.
 */
import type { JsonNode, ParsedDocument } from "./types.js";

/** A container node with at least one child can be expanded. */
export function isExpandable(node: JsonNode): boolean {
  return (node.type === "object" || node.type === "array") && node.childIds.length > 0;
}

/** Resolve a node's direct children (childIds → nodes), in document order. */
export function childrenOf(doc: ParsedDocument, id: string): JsonNode[] {
  const node = doc.nodes.get(id);
  if (!node) return [];
  const out: JsonNode[] = [];
  for (const childId of node.childIds) {
    const child = doc.nodes.get(childId);
    if (child) out.push(child);
  }
  return out;
}

/**
 * Ids of all ancestors of `id`, from immediate parent up to the root.
 * Excludes `id` itself. Returns [] for the root or an unknown id.
 */
export function ancestorsOf(doc: ParsedDocument, id: string): string[] {
  const out: string[] = [];
  let current = doc.nodes.get(id)?.parent;
  while (current !== undefined) {
    out.push(current);
    current = doc.nodes.get(current)?.parent;
  }
  return out;
}

/**
 * Return a NEW expanded-set with every ancestor of `id` expanded, so the node
 * at `id` becomes visible. Used by search to reveal a match. Immutable: never
 * mutates the input set (see docs/LLD.md §3.3).
 */
export function revealPath(
  expandedIds: ReadonlySet<string>,
  doc: ParsedDocument,
  id: string,
): Set<string> {
  const next = new Set(expandedIds);
  for (const ancestorId of ancestorsOf(doc, id)) next.add(ancestorId);
  return next;
}

/** Minimal row shape the navigation helpers need. */
interface RowRef {
  id: string;
}

/**
 * Id of the row after the selected one, for down-arrow navigation.
 * Operates on the flattened visible rows, so it naturally skips collapsed
 * subtrees. Returns the first row when nothing is selected; null at the end.
 */
export function nextVisible(rows: readonly RowRef[], selectedId: string | null): string | null {
  if (rows.length === 0) return null;
  if (selectedId === null) return rows[0]!.id;
  const i = rows.findIndex((r) => r.id === selectedId);
  if (i === -1) return rows[0]!.id;
  const next = rows[i + 1];
  return next ? next.id : null;
}

/**
 * Id of the row before the selected one, for up-arrow navigation.
 * Returns the last row when nothing is selected; null at the start.
 */
export function prevVisible(rows: readonly RowRef[], selectedId: string | null): string | null {
  if (rows.length === 0) return null;
  if (selectedId === null) return rows[rows.length - 1]!.id;
  const i = rows.findIndex((r) => r.id === selectedId);
  if (i === -1) return rows[rows.length - 1]!.id;
  const prev = rows[i - 1];
  return prev ? prev.id : null;
}
