/**
 * Clipboard engine — produces the STRINGS to copy. The actual
 * navigator.clipboard write happens in the UI layer (DOM stays out of core).
 * See docs/LLD.md §8.
 */
import type { JsonNode, ParsedDocument } from "./types.js";

/** The node's RFC 9535 JSONPath (pastes into jq and other tools). */
export function copyPath(node: JsonNode): string {
  return node.path;
}

/**
 * Rebuild the plain JS value for a node from the flat document. Containers hold
 * no value in the tree, so their contents are reconstructed from `childIds`.
 */
export function reconstruct(doc: ParsedDocument, id: string): unknown {
  const node = doc.nodes.get(id);
  if (!node) return undefined;
  if (node.type === "object") {
    const obj: Record<string, unknown> = {};
    for (const childId of node.childIds) {
      const child = doc.nodes.get(childId);
      if (child) obj[child.key] = reconstruct(doc, childId);
    }
    return obj;
  }
  if (node.type === "array") {
    return node.childIds.map((childId) => reconstruct(doc, childId));
  }
  return node.value;
}

/**
 * The string to copy for a node's value:
 * - leaf string → the raw string (unquoted, most useful to paste)
 * - other leaf  → its stringified form
 * - container   → pretty-printed JSON of the whole subtree
 */
export function copyValue(doc: ParsedDocument, id: string): string {
  const node = doc.nodes.get(id);
  if (!node) return "";
  if (node.type === "object" || node.type === "array") {
    return JSON.stringify(reconstruct(doc, id), null, 2);
  }
  if (node.type === "string") return String(node.value);
  return String(node.value);
}
