import { describe, expect, it } from "vitest";
import { loadSync } from "./parser.js";
import { copyPath, copyValue, reconstruct } from "./clipboard.js";

const doc = loadSync({ users: [{ name: "Ada", age: 36 }], active: true, note: null });

describe("copyPath", () => {
  it("returns the node's JSONPath", () => {
    expect(copyPath(doc.nodes.get("$.users[0].name")!)).toBe("$.users[0].name");
  });
});

describe("reconstruct", () => {
  it("rebuilds a container subtree to plain JS", () => {
    expect(reconstruct(doc, "$.users[0]")).toEqual({ name: "Ada", age: 36 });
    expect(reconstruct(doc, "$.users")).toEqual([{ name: "Ada", age: 36 }]);
  });
  it("returns leaf values directly", () => {
    expect(reconstruct(doc, "$.active")).toBe(true);
    expect(reconstruct(doc, "$.note")).toBe(null);
  });
  it("round-trips the whole document", () => {
    expect(reconstruct(doc, "$")).toEqual({
      users: [{ name: "Ada", age: 36 }],
      active: true,
      note: null,
    });
  });
});

describe("copyValue", () => {
  it("copies a leaf string unquoted", () => {
    expect(copyValue(doc, "$.users[0].name")).toBe("Ada");
  });
  it("stringifies non-string leaves", () => {
    expect(copyValue(doc, "$.users[0].age")).toBe("36");
    expect(copyValue(doc, "$.active")).toBe("true");
    expect(copyValue(doc, "$.note")).toBe("null");
  });
  it("pretty-prints containers as JSON", () => {
    expect(copyValue(doc, "$.users[0]")).toBe('{\n  "name": "Ada",\n  "age": 36\n}');
  });
  it("returns empty string for unknown ids", () => {
    expect(copyValue(doc, "$.nope")).toBe("");
  });
});
