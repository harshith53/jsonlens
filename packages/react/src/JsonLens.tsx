import { type CSSProperties, useEffect, useMemo, useState } from "react";
import {
  type JsonNode,
  type LensController,
  type ParsedDocument,
  createLens,
  load,
} from "@jsonlens/core";
import { getTheme } from "@jsonlens/themes";
import { LensContext } from "./context.js";
import { type IconStyle, DEFAULT_RENDER_CONFIG, RenderConfigContext } from "./config.js";
import { Tree } from "./Tree.js";

export interface JsonLensProps {
  /** JSON data: a raw JSON string or an already-parsed value. */
  data: string | unknown;
  /** Theme name (github, dracula, nord, tokyo-night). Unknown → github. */
  theme?: string;
  /** Viewport height in px. */
  height?: number;
  /** Override the font size (px) from the theme. */
  fontSize?: number;

  // ---- expansion ----
  /** Expand the root on load. Default true. Ignored when defaultExpandDepth is set. */
  expandRoot?: boolean;
  /** Expand every container below this depth on load (0=collapsed, 1=root, Infinity=all). */
  defaultExpandDepth?: number;
  /** Sort object keys alphabetically. Default false. */
  sortKeys?: boolean;

  // ---- display (RenderConfig) ----
  /** Pixels of indent per depth level. Default 16. */
  indentWidth?: number;
  /** Chevron style: triangle | circle | square. Default triangle. */
  iconStyle?: IconStyle;
  /** Show a type badge on each row. Default false. */
  displayDataTypes?: boolean;
  /** Show container child counts ({3}/[5]). Default true. */
  displaySize?: boolean;
  /** Wrap object keys in quotes. Default false. */
  quotesOnKeys?: boolean;
  /** Truncate string values longer than this (0 = never). Default 0. */
  collapseStringsAfterLength?: number;
  /** Root row label; false hides it. Default false. */
  rootName?: string | false;

  // ---- interaction ----
  /** Enable copy shortcuts. Default true. */
  enableClipboard?: boolean;
  /** Show the built-in search bar. Default true. */
  search?: boolean;
  /** Rows rendered beyond the viewport, each side. Default 8. */
  overscan?: number;

  // ---- styling & callbacks ----
  /** Custom styles merged onto the root element (wins over theme defaults). */
  style?: CSSProperties;
  /** Class name on the root element. */
  className?: string;
  /** Called once the document is parsed, with the controller. */
  onReady?: (controller: LensController) => void;
  /** Called after a copy action. */
  onCopy?: (kind: "value" | "path", text: string) => void;
  /** Called when the selected node changes (null when cleared). */
  onSelect?: (node: JsonNode | null) => void;
  /** Called when parsing/loading fails. */
  onError?: (error: Error) => void;
}

/**
 * Top-level component. Parses `data` (async, worker-ready in core), builds a
 * lens controller, applies the theme's CSS variables, provides display config,
 * and renders the virtualized tree.
 */
export function JsonLens(props: JsonLensProps) {
  const {
    data,
    theme = "github",
    height,
    fontSize,
    expandRoot,
    defaultExpandDepth,
    sortKeys,
    search = true,
    overscan,
    style,
    className,
    onReady,
    onCopy,
    onSelect,
    onError,
  } = props;

  const [doc, setDoc] = useState<ParsedDocument | null>(null);
  const [controller, setController] = useState<LensController | null>(null);
  const [parseError, setParseError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    setParseError(null);
    setController(null);
    setDoc(null);
    void load(data, { sortKeys })
      .then((doc) => {
        if (!alive) return;
        setDoc(doc);
      })
      .catch((error: unknown) => {
        if (!alive) return;
        const err = error instanceof Error ? error : new Error(String(error));
        setParseError(err.message);
        onError?.(err);
      });
    return () => {
      alive = false;
    };
    // Re-parse only when input changes.
  }, [data, sortKeys]);

  // Rebuild controller when expansion policy changes.
  useEffect(() => {
    if (!doc || parseError) return;
    const c = createLens(doc, { theme, expandRoot, defaultExpandDepth });
    setController(c);
    onReady?.(c);
  }, [doc, parseError, expandRoot, defaultExpandDepth, onReady]);

  // Keep theme in sync without requiring reparsing.
  useEffect(() => {
    if (!controller) return;
    controller.setTheme(theme);
  }, [controller, theme]);

  // Fire onSelect when the selected node changes.
  useEffect(() => {
    if (!controller || !onSelect) return;
    let prev = controller.store.getState().selectedId;
    return controller.store.subscribe(() => {
      const id = controller.store.getState().selectedId;
      if (id !== prev) {
        prev = id;
        onSelect(id ? (controller.store.getState().doc.nodes.get(id) ?? null) : null);
      }
    });
  }, [controller, onSelect]);

  const renderConfig = useMemo(
    () => ({
      ...DEFAULT_RENDER_CONFIG,
      ...(props.indentWidth !== undefined && { indentWidth: props.indentWidth }),
      ...(props.iconStyle !== undefined && { iconStyle: props.iconStyle }),
      ...(props.displayDataTypes !== undefined && { displayDataTypes: props.displayDataTypes }),
      ...(props.displaySize !== undefined && { displaySize: props.displaySize }),
      ...(props.quotesOnKeys !== undefined && { quotesOnKeys: props.quotesOnKeys }),
      ...(props.collapseStringsAfterLength !== undefined && {
        collapseStringsAfterLength: props.collapseStringsAfterLength,
      }),
      ...(props.rootName !== undefined && { rootName: props.rootName }),
      ...(props.enableClipboard !== undefined && { enableClipboard: props.enableClipboard }),
    }),
    [
      props.indentWidth,
      props.iconStyle,
      props.displayDataTypes,
      props.displaySize,
      props.quotesOnKeys,
      props.collapseStringsAfterLength,
      props.rootName,
      props.enableClipboard,
    ],
  );

  const tokens = getTheme(theme);
  const rootStyle: CSSProperties = {
    ...(tokens.vars as unknown as CSSProperties),
    ...(fontSize ? { ["--jsonlens-font-size" as string]: `${fontSize}px` } : {}),
    background: "var(--jsonlens-bg)",
    color: "var(--jsonlens-fg)",
    border: "1px solid var(--jsonlens-border)",
    borderRadius: 8,
    overflow: "hidden",
    ...style,
  };

  if (parseError) {
    return (
      <div data-jsonlens-error className={className} style={rootStyle}>
        <div
          style={{ padding: 12, color: "var(--jsonlens-danger, #c62828)", fontFamily: "monospace" }}
        >
          Failed to parse JSON: {parseError}
        </div>
      </div>
    );
  }

  if (!controller) {
    return (
      <div data-jsonlens-loading className={className} style={rootStyle}>
        <div style={{ padding: 12, color: "var(--jsonlens-muted)" }}>Loading…</div>
      </div>
    );
  }

  return (
    <LensContext.Provider value={controller}>
      <RenderConfigContext.Provider value={renderConfig}>
        <div data-jsonlens-root data-jsonlens-theme={theme} className={className} style={rootStyle}>
          <Tree height={height} search={search} overscan={overscan} onCopy={onCopy} />
        </div>
      </RenderConfigContext.Provider>
    </LensContext.Provider>
  );
}
