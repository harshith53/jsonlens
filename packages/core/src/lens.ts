/**
 * Lens controller — binds a parsed document to a `LensState` store and exposes
 * the actions the UI dispatches. Framework-free: React/Vue/etc. wrap `store`
 * with their own reactivity. See docs/LLD.md §3.4.
 */
import type { LensState, ParsedDocument, SearchMode, VisibleRow } from "./types.js";
import { type Store, createStore } from "./store.js";
import { flatten } from "./flatten.js";
import { ancestorsOf, isExpandable, nextVisible, prevVisible } from "./tree.js";
import { search } from "./search.js";

export interface LensOptions {
  theme?: string;
  /** Expand the root node(s) on load so content is visible immediately. Default true. */
  expandRoot?: boolean;
  /**
   * Expand every container whose depth is `< defaultExpandDepth` on load, so
   * nodes down to that depth are visible. Overrides `expandRoot` when set.
   * 0 = fully collapsed, 1 = root only (same as expandRoot), Infinity = all.
   */
  defaultExpandDepth?: number;
  /**
   * How search reveals matches in the tree:
   * - "active": expand ancestors only for the active match (default, faster)
   * - "all": expand ancestors for every match
   */
  revealMatches?: "active" | "all";
}

export interface LensController {
  store: Store<LensState>;
  /** Current visible rows (flatten of the current expanded set). */
  getRows(): VisibleRow[];
  toggle(id: string): void;
  expand(id: string): void;
  collapse(id: string): void;
  expandAll(): void;
  collapseAll(): void;
  select(id: string | null): void;
  selectNext(): void;
  selectPrev(): void;
  setSearch(query: string, mode: SearchMode): void;
  nextMatch(): void;
  prevMatch(): void;
  setTheme(name: string): void;
}

function initialState(doc: ParsedDocument, opts: LensOptions): LensState {
  // depth<N containers expanded. Default: root only (depth<1), or none if expandRoot:false.
  const depth = opts.defaultExpandDepth ?? (opts.expandRoot === false ? 0 : 1);
  const expandedIds = new Set<string>();
  if (depth > 0) {
    for (const node of doc.nodes.values()) {
      if (isExpandable(node) && node.depth < depth) expandedIds.add(node.id);
    }
  }
  return {
    doc,
    expandedIds,
    selectedId: null,
    search: { query: "", mode: "keys", matchIds: [], activeMatch: -1 },
    theme: opts.theme ?? "github",
  };
}

/** All container node ids in the document (used by expandAll). */
function allContainerIds(doc: ParsedDocument): string[] {
  const ids: string[] = [];
  for (const node of doc.nodes.values()) if (isExpandable(node)) ids.push(node.id);
  return ids;
}

export function createLens(doc: ParsedDocument, opts: LensOptions = {}): LensController {
  const store = createStore<LensState>(initialState(doc, opts));
  const revealMatches = opts.revealMatches ?? "active";

  const setExpanded = (mutate: (set: Set<string>) => void) =>
    store.setState((s) => {
      const expandedIds = new Set(s.expandedIds);
      mutate(expandedIds);
      return { ...s, expandedIds };
    });

  const getRows = () => flatten(store.getState().doc, store.getState().expandedIds);

  return {
    store,
    getRows,
    toggle: (id) => setExpanded((set) => (set.has(id) ? set.delete(id) : set.add(id))),
    expand: (id) => setExpanded((set) => set.add(id)),
    collapse: (id) => setExpanded((set) => set.delete(id)),
    expandAll: () =>
      store.setState((s) => ({ ...s, expandedIds: new Set(allContainerIds(s.doc)) })),
    collapseAll: () => store.setState((s) => ({ ...s, expandedIds: new Set() })),
    select: (id) => store.setState((s) => ({ ...s, selectedId: id })),
    selectNext: () =>
      store.setState((s) => ({ ...s, selectedId: nextVisible(getRows(), s.selectedId) })),
    selectPrev: () =>
      store.setState((s) => ({ ...s, selectedId: prevVisible(getRows(), s.selectedId) })),
    setSearch: (query, mode) =>
      store.setState((s) => {
        const matchIds = search(s.doc, query, mode);
        // Reveal matches by policy. Active-first keeps broad queries responsive.
        let expandedIds = s.expandedIds;
        if (matchIds.length > 0) {
          expandedIds = new Set(s.expandedIds);
          const idsToReveal = revealMatches === "all" ? matchIds : [matchIds[0]!];
          for (const id of idsToReveal) {
            for (const a of ancestorsOf(s.doc, id)) expandedIds.add(a);
          }
        }
        const activeMatch = matchIds.length > 0 ? 0 : -1;
        const selectedId = matchIds.length > 0 ? matchIds[0]! : s.selectedId;
        return { ...s, search: { query, mode, matchIds, activeMatch }, expandedIds, selectedId };
      }),
    nextMatch: () =>
      store.setState((s) => {
        const { matchIds, activeMatch } = s.search;
        if (matchIds.length === 0) return s;
        const idx = (activeMatch + 1) % matchIds.length;
        const selectedId = matchIds[idx]!;
        const expandedIds = new Set(s.expandedIds);
        for (const a of ancestorsOf(s.doc, selectedId)) expandedIds.add(a);
        return { ...s, search: { ...s.search, activeMatch: idx }, selectedId, expandedIds };
      }),
    prevMatch: () =>
      store.setState((s) => {
        const { matchIds, activeMatch } = s.search;
        if (matchIds.length === 0) return s;
        const idx = (activeMatch - 1 + matchIds.length) % matchIds.length;
        const selectedId = matchIds[idx]!;
        const expandedIds = new Set(s.expandedIds);
        for (const a of ancestorsOf(s.doc, selectedId)) expandedIds.add(a);
        return { ...s, search: { ...s.search, activeMatch: idx }, selectedId, expandedIds };
      }),
    setTheme: (name) => store.setState((s) => ({ ...s, theme: name })),
  };
}
