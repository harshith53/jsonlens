import { createContext, useContext } from "react";

export type IconStyle = "triangle" | "circle" | "square";

/** Presentation options shared by the tree components via context. */
export interface RenderConfig {
  /** Pixels of indent per depth level. Default 16. */
  indentWidth: number;
  /** Expand/collapse chevron glyph set. Default "triangle". */
  iconStyle: IconStyle;
  /** Show a small type badge (string/number/…) on each row. Default false. */
  displayDataTypes: boolean;
  /** Show child counts on containers ({3} / [5]). Default true. */
  displaySize: boolean;
  /** Wrap object keys in quotes. Default false. */
  quotesOnKeys: boolean;
  /** Truncate string values longer than this (0 = never). Default 0. */
  collapseStringsAfterLength: number;
  /** Label for the root node; false hides the root key. Default false (hidden). */
  rootName: string | false;
  /** Enable copy shortcuts (⌘/Ctrl+C, ⌘/Ctrl+Shift+C). Default true. */
  enableClipboard: boolean;
}

export const DEFAULT_RENDER_CONFIG: RenderConfig = {
  indentWidth: 16,
  iconStyle: "triangle",
  displayDataTypes: false,
  displaySize: true,
  quotesOnKeys: false,
  collapseStringsAfterLength: 0,
  rootName: false,
  enableClipboard: true,
};

export const RenderConfigContext = createContext<RenderConfig>(DEFAULT_RENDER_CONFIG);

export function useRenderConfig(): RenderConfig {
  return useContext(RenderConfigContext);
}

/** Chevron glyphs per icon style: [expanded, collapsed]. */
export const ICONS: Record<IconStyle, [string, string]> = {
  triangle: ["▼", "▶"],
  circle: ["⊖", "⊕"],
  square: ["⊟", "⊞"],
};
