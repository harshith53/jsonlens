/**
 * Virtualization contract — core estimates a row's pixel height BEFORE the UI
 * mounts it. The React layer feeds this to @tanstack/react-virtual as
 * `estimateSize`, then measures the real height after mount and corrects.
 * Lives in core so non-React adapters share one estimation model.
 * See docs/LLD.md §6 and docs/HLD.md §6.1 (variable-height virtualization).
 */
import type { VisibleRow } from "./types.js";

export interface RenderCtx {
  /** Average character width in px for the row font (monospace assumed). */
  charWidth: number;
  /** Available width in px for the value text (after indent + gutter). */
  viewportWidth: number;
  /** Height in px of a single text line. */
  lineHeight: number;
}

/** Sensible defaults for a 13px monospace UI; callers override from real measurements. */
export const DEFAULT_RENDER_CTX: RenderCtx = {
  charWidth: 7.8,
  viewportWidth: 800,
  lineHeight: 22,
};

/**
 * Estimate a row's height. Containers and short leaves are one line; long
 * string values wrap across multiple lines. The estimate only needs to be
 * close — the UI measures the true height post-mount.
 */
export function estimateRowHeight(row: VisibleRow, ctx: RenderCtx = DEFAULT_RENDER_CTX): number {
  const { node } = row;

  // Only string leaves can wrap in v1; everything else is a single line.
  if (node.type !== "string" || typeof node.value !== "string") {
    return ctx.lineHeight;
  }

  // Width available for the value shrinks as depth increases (indentation).
  const indent = row.depth * ctx.charWidth * 2;
  const keyWidth = (node.key.length + 2) * ctx.charWidth; // "key: "
  const available = Math.max(ctx.charWidth, ctx.viewportWidth - indent - keyWidth);

  const valueWidthPx = node.value.length * ctx.charWidth;
  const lines = Math.max(1, Math.ceil(valueWidthPx / available));
  return lines * ctx.lineHeight;
}
