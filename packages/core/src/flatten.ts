/**
 * Flatten engine — tree + expanded-state → ordered list of visible rows.
 * See docs/LLD.md §5. Pre-order DFS; descends into a container only when it is
 * in `expandedIds`, so collapsed subtrees cost nothing.
 */
import type { ParsedDocument, VisibleRow } from "./types.js";
import { isExpandable } from "./tree.js";

interface Frame {
  id: string;
  /** 1-based index among siblings. */
  posinset: number;
  /** Sibling count. */
  setsize: number;
}

/**
 * Produce the ordered list of rows that could currently be on screen.
 * Complexity: O(v) where v = number of visible rows (NOT total node count) —
 * collapsed subtrees are never walked.
 */
export function flatten(doc: ParsedDocument, expandedIds: ReadonlySet<string>): VisibleRow[] {
  const rows: VisibleRow[] = [];

  // Seed the stack with the roots, reversed so the first root is processed first.
  const stack: Frame[] = [];
  const rootCount = doc.rootIds.length;
  for (let i = rootCount - 1; i >= 0; i--) {
    stack.push({ id: doc.rootIds[i]!, posinset: i + 1, setsize: rootCount });
  }

  while (stack.length > 0) {
    const frame = stack.pop()!;
    const node = doc.nodes.get(frame.id);
    if (!node) continue;

    const hasChildren = isExpandable(node);
    const isExpanded = hasChildren && expandedIds.has(node.id);

    rows.push({
      id: node.id,
      depth: node.depth,
      node,
      isExpanded,
      hasChildren,
      posinset: frame.posinset,
      setsize: frame.setsize,
    });

    if (isExpanded) {
      // Push children reversed so they emerge in document order.
      const childCount = node.childIds.length;
      for (let i = childCount - 1; i >= 0; i--) {
        stack.push({ id: node.childIds[i]!, posinset: i + 1, setsize: childCount });
      }
    }
  }

  return rows;
}
