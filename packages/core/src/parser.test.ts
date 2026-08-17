import { describe, expect, it } from "vitest";
import { load, loadSync } from "./parser.js";
import type { ParsedDocument } from "./types.js";

const node = (doc: ParsedDocument, id: string) => {
  const n = doc.nodes.get(id);
  if (!n) throw new Error(`missing node ${id}`);
  return n;
};

describe("parser: primitive roots", () => {
  it.each([
    ["42", "number", 42],
    ['"hi"', "string", "hi"],
    ["true", "boolean", true],
    ["null", "null", null],
  ] as const)("parses %s as a %s leaf", (input, type, value) => {
    const doc = loadSync(input);
    expect(doc.nodeCount).toBe(1);
    const root = node(doc, "$");
    expect(root.type).toBe(type);
    expect(root.value).toBe(value);
    expect(root.childIds).toEqual([]);
    expect(root.depth).toBe(0);
  });
});

describe("parser: objects and arrays", () => {
  it("parses a flat object", () => {
    const doc = loadSync({ name: "John", age: 30 });
    expect(doc.nodeCount).toBe(3); // root + 2 members
    const root = node(doc, "$");
    expect(root.type).toBe("object");
    expect(root.value).toBeUndefined(); // containers hold no value
    expect(root.childIds).toEqual(["$.name", "$.age"]); // document order preserved
    expect(node(doc, "$.name").value).toBe("John");
    expect(node(doc, "$.age").depth).toBe(1);
  });

  it("parses arrays with index paths", () => {
    const doc = loadSync([10, 20, 30]);
    expect(doc.nodeCount).toBe(4);
    expect(node(doc, "$").childIds).toEqual(["$[0]", "$[1]", "$[2]"]);
    expect(node(doc, "$[1]").key).toBe("1");
    expect(node(doc, "$[1]").value).toBe(20);
  });

  it("parses nested structures with correct depth and parent links", () => {
    const doc = loadSync({ users: [{ name: "A" }] });
    expect(node(doc, "$.users").type).toBe("array");
    expect(node(doc, "$.users[0]").type).toBe("object");
    expect(node(doc, "$.users[0].name").value).toBe("A");
    expect(node(doc, "$.users[0].name").depth).toBe(3);
    expect(node(doc, "$.users[0].name").parent).toBe("$.users[0]");
  });

  it("handles empty object and array as leaf-like containers", () => {
    const doc = loadSync({ a: {}, b: [] });
    expect(node(doc, "$.a").childIds).toEqual([]);
    expect(node(doc, "$.b").childIds).toEqual([]);
    expect(node(doc, "$.a").type).toBe("object");
    expect(node(doc, "$.b").type).toBe("array");
  });
});

describe("parser: RFC 9535 path escaping", () => {
  it("uses dot notation for safe keys", () => {
    const doc = loadSync({ validKey_1: 1 });
    expect(doc.nodes.has("$.validKey_1")).toBe(true);
  });

  it("uses bracket notation for keys with special characters", () => {
    const doc = loadSync({ "weird key!": 1, "with'quote": 2 });
    expect(doc.nodes.has("$['weird key!']")).toBe(true);
    expect(doc.nodes.has("$['with\\'quote']")).toBe(true);
  });
});

describe("parser: input handling", () => {
  it("accepts a JSON string and an already-parsed value equivalently", () => {
    const fromString = loadSync('{"a":1}');
    const fromValue = loadSync({ a: 1 });
    expect(fromString.nodeCount).toBe(fromValue.nodeCount);
    expect(fromString.nodes.get("$.a")?.value).toBe(1);
  });

  it("load() is async and matches loadSync()", async () => {
    const a = await load({ a: 1 });
    const b = loadSync({ a: 1 });
    expect(a.nodeCount).toBe(b.nodeCount);
  });

  it("sortKeys sorts object keys alphabetically", () => {
    const doc = loadSync({ banana: 1, apple: 2, cherry: 3 }, { sortKeys: true });
    expect(node(doc, "$").childIds).toEqual(["$.apple", "$.banana", "$.cherry"]);
  });

  it("preserves document order by default", () => {
    const doc = loadSync({ banana: 1, apple: 2 });
    expect(node(doc, "$").childIds).toEqual(["$.banana", "$.apple"]);
  });

  it("does not overflow on deep documents", () => {
    // Build a 2000-deep nested object; recursion would blow the stack.
    let deep: unknown = 0;
    for (let i = 0; i < 2000; i++) deep = { next: deep };
    const doc = loadSync(deep);
    expect(doc.nodeCount).toBe(2001);
  });
});
