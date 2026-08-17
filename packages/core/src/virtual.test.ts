import { describe, expect, it } from "vitest";
import { DEFAULT_RENDER_CTX, estimateRowHeight } from "./virtual.js";
import type { JsonNode, VisibleRow } from "./types.js";

const row = (node: Partial<JsonNode>, depth = 0): VisibleRow => ({
  id: node.id ?? "$",
  depth,
  node: {
    id: "$",
    key: "k",
    value: undefined,
    path: "$",
    depth,
    type: "string",
    childIds: [],
    ...node,
  },
  isExpanded: false,
  hasChildren: false,
  posinset: 1,
  setsize: 1,
});

describe("estimateRowHeight", () => {
  it("gives a single line to non-string nodes", () => {
    expect(estimateRowHeight(row({ type: "number", value: 42 }))).toBe(
      DEFAULT_RENDER_CTX.lineHeight,
    );
    expect(estimateRowHeight(row({ type: "object", value: undefined }))).toBe(
      DEFAULT_RENDER_CTX.lineHeight,
    );
  });

  it("gives a single line to short strings", () => {
    expect(estimateRowHeight(row({ type: "string", value: "hi" }))).toBe(
      DEFAULT_RENDER_CTX.lineHeight,
    );
  });

  it("estimates multiple lines for long strings", () => {
    const long = "x".repeat(1000);
    const h = estimateRowHeight(row({ type: "string", value: long }));
    expect(h).toBeGreaterThan(DEFAULT_RENDER_CTX.lineHeight);
    expect(h % DEFAULT_RENDER_CTX.lineHeight).toBe(0); // whole number of lines
  });

  it("estimates taller rows at deeper indentation (less width)", () => {
    const long = "x".repeat(300);
    const shallow = estimateRowHeight(row({ type: "string", value: long }, 0));
    const deep = estimateRowHeight(row({ type: "string", value: long }, 10));
    expect(deep).toBeGreaterThanOrEqual(shallow);
  });
});
