import { describe, expect, it } from "vitest";
import { loadSync } from "./parser.js";
import {
  ancestorsOf,
  childrenOf,
  isExpandable,
  nextVisible,
  prevVisible,
  revealPath,
} from "./tree.js";

const doc = loadSync({ users: [{ name: "Ada" }, { name: "Bob" }], count: 2 });

describe("isExpandable", () => {
  it("is true for non-empty containers", () => {
    expect(isExpandable(doc.nodes.get("$")!)).toBe(true);
    expect(isExpandable(doc.nodes.get("$.users")!)).toBe(true);
  });
  it("is false for leaves and empty containers", () => {
    expect(isExpandable(doc.nodes.get("$.count")!)).toBe(false);
    const empty = loadSync({ a: {} });
    expect(isExpandable(empty.nodes.get("$.a")!)).toBe(false);
  });
});

describe("childrenOf", () => {
  it("returns direct children in document order", () => {
    expect(childrenOf(doc, "$").map((n) => n.id)).toEqual(["$.users", "$.count"]);
    expect(childrenOf(doc, "$.users").map((n) => n.id)).toEqual(["$.users[0]", "$.users[1]"]);
  });
  it("returns [] for leaves and unknown ids", () => {
    expect(childrenOf(doc, "$.count")).toEqual([]);
    expect(childrenOf(doc, "$.nope")).toEqual([]);
  });
});

describe("ancestorsOf", () => {
  it("lists parents from immediate to root", () => {
    expect(ancestorsOf(doc, "$.users[0].name")).toEqual(["$.users[0]", "$.users", "$"]);
  });
  it("returns [] for root", () => {
    expect(ancestorsOf(doc, "$")).toEqual([]);
  });
});

describe("revealPath", () => {
  it("adds every ancestor without mutating the input set", () => {
    const start = new Set<string>();
    const next = revealPath(start, doc, "$.users[0].name");
    expect(next).not.toBe(start);
    expect(start.size).toBe(0);
    expect([...next].sort()).toEqual(["$", "$.users", "$.users[0]"]);
  });
  it("keeps already-expanded ids", () => {
    const next = revealPath(new Set(["$.count"]), doc, "$.users[0]");
    expect(next.has("$.count")).toBe(true);
    expect(next.has("$.users")).toBe(true);
  });
});

describe("nextVisible / prevVisible", () => {
  const rows = [{ id: "a" }, { id: "b" }, { id: "c" }];
  it("nextVisible walks forward and stops at the end", () => {
    expect(nextVisible(rows, null)).toBe("a");
    expect(nextVisible(rows, "a")).toBe("b");
    expect(nextVisible(rows, "c")).toBe(null);
  });
  it("prevVisible walks backward and stops at the start", () => {
    expect(prevVisible(rows, null)).toBe("c");
    expect(prevVisible(rows, "c")).toBe("b");
    expect(prevVisible(rows, "a")).toBe(null);
  });
  it("handles empty rows and unknown selection", () => {
    expect(nextVisible([], "x")).toBe(null);
    expect(nextVisible(rows, "x")).toBe("a");
    expect(prevVisible(rows, "x")).toBe("c");
  });
});
