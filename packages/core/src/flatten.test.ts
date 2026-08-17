import { describe, expect, it } from "vitest";
import { loadSync } from "./parser.js";
import { flatten } from "./flatten.js";

const doc = loadSync({ users: [{ name: "Ada" }, { name: "Bob" }], count: 2 });

describe("flatten", () => {
  it("collapsed root shows only the root row", () => {
    const rows = flatten(doc, new Set());
    expect(rows.map((r) => r.id)).toEqual(["$"]);
    expect(rows[0]!.hasChildren).toBe(true);
    expect(rows[0]!.isExpanded).toBe(false);
  });

  it("expanding root reveals direct children in order", () => {
    const rows = flatten(doc, new Set(["$"]));
    expect(rows.map((r) => r.id)).toEqual(["$", "$.users", "$.count"]);
  });

  it("descends only into expanded containers", () => {
    const rows = flatten(doc, new Set(["$", "$.users"]));
    expect(rows.map((r) => r.id)).toEqual(["$", "$.users", "$.users[0]", "$.users[1]", "$.count"]);
    // $.users[0] is a container but not expanded → its child is not shown.
    expect(rows.find((r) => r.id === "$.users[0].name")).toBeUndefined();
  });

  it("fully expanded shows every node once", () => {
    const all = new Set(doc.nodes.keys());
    const rows = flatten(doc, all);
    expect(rows).toHaveLength(doc.nodeCount);
  });

  it("carries depth for indentation", () => {
    const rows = flatten(doc, new Set(["$", "$.users", "$.users[0]"]));
    expect(rows.find((r) => r.id === "$.users[0].name")!.depth).toBe(3);
  });

  it("computes posinset/setsize per sibling group (ARIA)", () => {
    const rows = flatten(doc, new Set(["$", "$.users"]));
    const users = rows.find((r) => r.id === "$.users")!;
    expect(users.posinset).toBe(1);
    expect(users.setsize).toBe(2); // $.users, $.count
    const bob = rows.find((r) => r.id === "$.users[1]")!;
    expect(bob.posinset).toBe(2);
    expect(bob.setsize).toBe(2); // two array elements
  });

  it("expanding a leaf id has no effect", () => {
    const rows = flatten(doc, new Set(["$", "$.count"]));
    expect(rows.map((r) => r.id)).toEqual(["$", "$.users", "$.count"]);
  });
});
