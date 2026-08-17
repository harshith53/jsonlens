import { useEffect, useMemo, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import {
  type SearchMode,
  copyPath,
  copyValue,
  defaultKeymap,
  estimateRowHeight,
  flatten,
} from "@jsonlens/core";
import { useLensController, useLensState } from "./hooks.js";
import { useRenderConfig } from "./config.js";
import { Node } from "./Node.js";

export interface TreeProps {
  /** Viewport height in px (the scroll container). Default 400. */
  height?: number;
  /** Rows to render beyond the viewport, each side. Default 8. */
  overscan?: number;
  /** Show the built-in search bar. Default true. */
  search?: boolean;
  /** Called after a copy action with what was copied. */
  onCopy?: (kind: "value" | "path", text: string) => void;
}

const SEARCH_MODES: SearchMode[] = ["keys", "values", "regex"];

/**
 * Virtualized tree with an optional search bar. Only the rows in (or near) the
 * viewport are mounted, so the DOM size is bounded by the window, not the
 * document. Row heights are estimated by core and measured post-mount.
 */
export function Tree({ height = 400, overscan = 8, search = true, onCopy }: TreeProps) {
  const controller = useLensController();
  const parentRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [mode, setMode] = useState<SearchMode>("keys");
  const keymap = useMemo(() => defaultKeymap(), []);
  const cfg = useRenderConfig();

  // Stable-ref slices → useMemo recomputes rows only when doc/expandedIds change.
  const doc = useLensState((s) => s.doc);
  const expandedIds = useLensState((s) => s.expandedIds);
  const selectedId = useLensState((s) => s.selectedId);
  const searchState = useLensState((s) => s.search);
  const rows = useMemo(() => flatten(doc, expandedIds), [doc, expandedIds]);

  const matchSet = useMemo(() => new Set(searchState.matchIds), [searchState.matchIds]);
  const activeId =
    searchState.activeMatch >= 0 ? (searchState.matchIds[searchState.activeMatch] ?? null) : null;

  const virtualizer = useVirtualizer({
    count: rows.length,
    getScrollElement: () => parentRef.current,
    estimateSize: (i) => estimateRowHeight(rows[i]!),
    overscan,
  });

  // Scroll the active match / selected row into view.
  useEffect(() => {
    const target = activeId ?? selectedId;
    if (!target) return;
    const index = rows.findIndex((r) => r.id === target);
    if (index >= 0) virtualizer.scrollToIndex(index, { align: "auto" });
    // virtualizer identity is stable; depend on the target + row set.
  }, [activeId, selectedId, rows, virtualizer]);

  return (
    <div
      onKeyDown={(e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "f") {
          e.preventDefault();
          searchRef.current?.focus();
          searchRef.current?.select();
        }
      }}
    >
      {search && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 8,
            padding: "6px 8px",
            borderBottom: "1px solid var(--jsonlens-border, #ddd)",
            background: "var(--jsonlens-bg, transparent)",
          }}
        >
          <input
            ref={searchRef}
            type="search"
            value={searchState.query}
            placeholder="Search…  (⌘/Ctrl+F)"
            onChange={(e) => controller.setSearch(e.target.value, mode)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (e.shiftKey) controller.prevMatch();
                else controller.nextMatch();
              } else if (e.key === "Escape") {
                controller.setSearch("", mode);
                searchRef.current?.blur();
              }
            }}
            style={{
              flex: 1,
              padding: "4px 8px",
              border: "1px solid var(--jsonlens-border, #ccc)",
              borderRadius: 4,
              background: "transparent",
              color: "var(--jsonlens-fg, inherit)",
              fontFamily: "var(--jsonlens-font, monospace)",
              fontSize: 12,
            }}
          />
          <select
            aria-label="Search mode"
            value={mode}
            onChange={(e) => {
              const m = e.target.value as SearchMode;
              setMode(m);
              controller.setSearch(searchState.query, m);
            }}
            style={{ fontSize: 12 }}
          >
            {SEARCH_MODES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
          <span
            style={{
              fontSize: 12,
              color: "var(--jsonlens-muted, #888)",
              minWidth: 48,
              textAlign: "right",
            }}
          >
            {searchState.matchIds.length > 0
              ? `${searchState.activeMatch + 1}/${searchState.matchIds.length}`
              : searchState.query
                ? "0/0"
                : ""}
          </span>
          <button
            type="button"
            aria-label="Previous match"
            onClick={() => controller.prevMatch()}
            style={miniBtn}
          >
            ↑
          </button>
          <button
            type="button"
            aria-label="Next match"
            onClick={() => controller.nextMatch()}
            style={miniBtn}
          >
            ↓
          </button>
        </div>
      )}

      <div
        ref={parentRef}
        role="tree"
        aria-label="JSON tree"
        tabIndex={0}
        onKeyDown={(e) => {
          const action = keymap.resolve({
            key: e.key,
            ctrl: e.ctrlKey,
            meta: e.metaKey,
            shift: e.shiftKey,
            alt: e.altKey,
          });
          if (!action) return;
          const state = controller.store.getState();
          const sel = state.selectedId;
          switch (action) {
            case "selectNext":
              e.preventDefault();
              controller.selectNext();
              break;
            case "selectPrev":
              e.preventDefault();
              controller.selectPrev();
              break;
            case "expand":
              if (sel) {
                e.preventDefault();
                controller.expand(sel);
              }
              break;
            case "collapse":
              if (sel) {
                e.preventDefault();
                controller.collapse(sel);
              }
              break;
            case "search":
              e.preventDefault();
              searchRef.current?.focus();
              searchRef.current?.select();
              break;
            case "copyValue":
              if (sel && cfg.enableClipboard) {
                e.preventDefault();
                const text = copyValue(state.doc, sel);
                void navigator.clipboard?.writeText(text);
                onCopy?.("value", text);
              }
              break;
            case "copyPath":
              if (sel && cfg.enableClipboard) {
                e.preventDefault();
                const node = state.doc.nodes.get(sel);
                if (node) {
                  const text = copyPath(node);
                  void navigator.clipboard?.writeText(text);
                  onCopy?.("path", text);
                }
              }
              break;
            default:
              break; // commandPalette etc. reserved
          }
        }}
        style={{
          height,
          overflow: "auto",
          background: "var(--jsonlens-bg, transparent)",
          color: "var(--jsonlens-fg, inherit)",
        }}
      >
        <div style={{ height: virtualizer.getTotalSize(), position: "relative", width: "100%" }}>
          {virtualizer.getVirtualItems().map((vItem) => {
            const row = rows[vItem.index]!;
            return (
              <div
                key={row.id}
                data-index={vItem.index}
                ref={virtualizer.measureElement}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  transform: `translateY(${vItem.start}px)`,
                }}
              >
                <Node
                  row={row}
                  selected={row.id === selectedId}
                  query={searchState.query}
                  mode={searchState.mode}
                  isMatch={matchSet.has(row.id)}
                  isActiveMatch={row.id === activeId}
                />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

const miniBtn: React.CSSProperties = {
  border: "1px solid var(--jsonlens-border, #ccc)",
  background: "transparent",
  color: "var(--jsonlens-fg, inherit)",
  borderRadius: 4,
  cursor: "pointer",
  width: 22,
  height: 22,
  lineHeight: 1,
  fontSize: 12,
};
