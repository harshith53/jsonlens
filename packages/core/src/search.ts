/**
 * Search engine (v1) — key/value substring + regex → matching node ids.
 * Fuzzy + full JSONPath query evaluation are deferred to v2 (docs/LLD.md §7).
 *
 * Results are returned in document order because `ParsedDocument.nodes` is a Map
 * whose insertion order is the parser's pre-order walk.
 */
import type { JsonType, ParsedDocument, SearchMode } from "./types.js";

function isContainer(type: JsonType): boolean {
  return type === "object" || type === "array";
}

/**
 * Find node ids matching `query`.
 * - `keys`   — case-insensitive substring on the node key.
 * - `values` — case-insensitive substring on a leaf's stringified value.
 * - `regex`  — case-insensitive RegExp against key (and leaf value). Invalid
 *              regex yields no matches rather than throwing.
 * Empty query → no matches.
 */
export function search(doc: ParsedDocument, query: string, mode: SearchMode): string[] {
  if (query === "") return [];

  const ids: string[] = [];

  if (mode === "regex") {
    let re: RegExp;
    try {
      re = new RegExp(query, "i");
    } catch {
      return [];
    }
    for (const node of doc.nodes.values()) {
      const leaf = !isContainer(node.type);
      if (re.test(node.key) || (leaf && re.test(String(node.value)))) ids.push(node.id);
    }
    return ids;
  }

  const q = query.toLowerCase();
  for (const node of doc.nodes.values()) {
    if (mode === "keys") {
      if (node.key.toLowerCase().includes(q)) ids.push(node.id);
    } else {
      // values
      if (!isContainer(node.type) && String(node.value).toLowerCase().includes(q)) {
        ids.push(node.id);
      }
    }
  }
  return ids;
}
