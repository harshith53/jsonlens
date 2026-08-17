import { type CSSProperties, type ReactNode } from "react";
import type { JsonType, SearchMode, VisibleRow } from "@jsonlens/core";
import { useLensController } from "./hooks.js";
import { ICONS, useRenderConfig } from "./config.js";

/** Short type badge label per JSON type. */
const TYPE_LABEL: Record<JsonType, string> = {
  object: "obj",
  array: "arr",
  string: "str",
  number: "num",
  boolean: "bool",
  null: "null",
};

function containerSummary(row: VisibleRow): string {
  const n = row.node.childIds.length;
  return row.node.type === "array" ? `[${n}]` : `{${n}}`;
}

/** The raw value text of a leaf (quoted for strings), before truncation. */
function leafText(row: VisibleRow): string {
  return row.node.type === "string" ? `"${String(row.node.value)}"` : String(row.node.value);
}

/** CSS variable for a leaf value's color, chosen by its JSON type. */
function valueColor(row: VisibleRow): string {
  if (row.hasChildren) return "var(--jsonlens-muted, #888)";
  switch (row.node.type) {
    case "string":
      return "var(--jsonlens-string, #ce9178)";
    case "number":
      return "var(--jsonlens-number, #b5cea8)";
    case "boolean":
      return "var(--jsonlens-boolean, #569cd6)";
    case "null":
      return "var(--jsonlens-null, #808080)";
    default:
      return "var(--jsonlens-value, inherit)";
  }
}

function matchRange(text: string, query: string, mode: SearchMode): [number, number] | null {
  if (!query) return null;
  if (mode === "regex") {
    try {
      const m = new RegExp(query, "i").exec(text);
      if (m && m[0].length > 0) return [m.index, m.index + m[0].length];
    } catch {
      return null;
    }
    return null;
  }
  const i = text.toLowerCase().indexOf(query.toLowerCase());
  return i === -1 ? null : [i, i + query.length];
}

function highlight(text: string, query: string, mode: SearchMode, active: boolean): ReactNode {
  const range = matchRange(text, query, mode);
  if (!range) return text;
  const [s, e] = range;
  return (
    <>
      {text.slice(0, s)}
      <mark
        style={{
          background: active
            ? "var(--jsonlens-match-active, #f5a623)"
            : "var(--jsonlens-match, rgba(245,166,35,0.4))",
          color: "inherit",
          borderRadius: 2,
          padding: "0 1px",
        }}
      >
        {text.slice(s, e)}
      </mark>
      {text.slice(e)}
    </>
  );
}

export interface NodeProps {
  row: VisibleRow;
  selected: boolean;
  query?: string;
  mode?: SearchMode;
  isMatch?: boolean;
  isActiveMatch?: boolean;
  style?: CSSProperties;
}

/** One row in the tree. Presentational; reads display options from RenderConfig. */
export function Node({
  row,
  selected,
  query = "",
  mode = "keys",
  isMatch = false,
  isActiveMatch = false,
  style,
}: NodeProps) {
  const controller = useLensController();
  const cfg = useRenderConfig();
  const { node, hasChildren, isExpanded, depth } = row;

  const isRoot = node.parent === undefined;
  const [openIcon, closedIcon] = ICONS[cfg.iconStyle];

  // Key label: root uses rootName (or is hidden); optional quotes.
  const keyLabel = isRoot ? (cfg.rootName === false ? "" : cfg.rootName) : node.key;
  const shownKey = keyLabel && cfg.quotesOnKeys && !isRoot ? `"${keyLabel}"` : keyLabel;

  // Value text: container summary, or a (optionally truncated) leaf value.
  let valueText: string;
  let truncated = false;
  if (hasChildren) {
    valueText = cfg.displaySize ? containerSummary(row) : "";
  } else {
    valueText = leafText(row);
    if (cfg.collapseStringsAfterLength > 0 && node.type === "string") {
      const raw = String(node.value);
      if (raw.length > cfg.collapseStringsAfterLength) {
        valueText = `"${raw.slice(0, cfg.collapseStringsAfterLength)}…"`;
        truncated = true;
      }
    }
  }

  const highlightKey = isMatch && (mode === "keys" || mode === "regex");
  const highlightVal =
    isMatch && !hasChildren && !truncated && (mode === "values" || mode === "regex");

  return (
    <div
      role="treeitem"
      aria-level={depth + 1}
      aria-posinset={row.posinset}
      aria-setsize={row.setsize}
      aria-expanded={hasChildren ? isExpanded : undefined}
      aria-selected={selected}
      data-jsonlens-node={node.id}
      data-jsonlens-match={isMatch ? "" : undefined}
      onClick={() => controller.select(node.id)}
      style={{
        display: "flex",
        alignItems: "flex-start",
        gap: 4,
        paddingLeft: depth * cfg.indentWidth + 8,
        cursor: "default",
        fontFamily: "var(--jsonlens-font, monospace)",
        fontSize: "var(--jsonlens-font-size, 13px)",
        outline: isActiveMatch ? "1px solid var(--jsonlens-match-active, #f5a623)" : "none",
        background: selected ? "var(--jsonlens-selection, rgba(120,160,255,0.18))" : "transparent",
        ...style,
      }}
    >
      {hasChildren ? (
        <button
          type="button"
          aria-label={isExpanded ? "Collapse" : "Expand"}
          onClick={(e) => {
            e.stopPropagation();
            controller.toggle(node.id);
          }}
          style={{
            border: "none",
            background: "none",
            cursor: "pointer",
            padding: 0,
            width: 14,
            color: "var(--jsonlens-chevron, #888)",
          }}
        >
          {isExpanded ? openIcon : closedIcon}
        </button>
      ) : (
        <span style={{ width: 14, display: "inline-block" }} aria-hidden="true" />
      )}

      {shownKey !== "" && (
        <>
          <span style={{ color: "var(--jsonlens-key, #9cdcfe)" }}>
            {highlightKey ? highlight(shownKey, query, mode, isActiveMatch) : shownKey}
          </span>
          <span aria-hidden="true">:</span>
        </>
      )}

      {cfg.displayDataTypes && (
        <span
          style={{
            fontSize: "0.8em",
            opacity: 0.6,
            padding: "0 4px",
            borderRadius: 3,
            border: "1px solid var(--jsonlens-border, #ccc)",
          }}
        >
          {TYPE_LABEL[node.type]}
        </span>
      )}

      {valueText !== "" && (
        <span
          title={truncated ? String(node.value) : undefined}
          style={{ color: valueColor(row), whiteSpace: "pre-wrap", wordBreak: "break-word" }}
        >
          {highlightVal ? highlight(valueText, query, mode, isActiveMatch) : valueText}
        </span>
      )}
    </div>
  );
}
