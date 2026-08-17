import { describe, expect, it } from "vitest";
import { loadSync } from "./parser.js";
import { search } from "./search.js";

const doc = loadSync({
  name: "Ada",
  nickname: "addie",
  age: 36,
  active: true,
  users: [{ name: "Bob" }, { name: "Cara" }],
});

describe("search: keys", () => {
  it("substring-matches keys, case-insensitive", () => {
    expect(search(doc, "name", "keys")).toEqual([
      "$.name",
      "$.nickname",
      "$.users[0].name",
      "$.users[1].name",
    ]);
    expect(search(doc, "NAME", "keys")).toContain("$.name");
  });
  it("empty query → no matches", () => {
    expect(search(doc, "", "keys")).toEqual([]);
  });
});

describe("search: values", () => {
  it("matches leaf values only, case-insensitive", () => {
    expect(search(doc, "ada", "values")).toEqual(["$.name"]); // "Ada"
    expect(search(doc, "add", "values")).toEqual(["$.nickname"]); // "addie"
    expect(search(doc, "bob", "values")).toEqual(["$.users[0].name"]);
  });
  it("stringifies non-string leaves", () => {
    expect(search(doc, "36", "values")).toEqual(["$.age"]);
    expect(search(doc, "true", "values")).toEqual(["$.active"]);
  });
  it("does not match container nodes", () => {
    expect(search(doc, "users", "values")).toEqual([]); // key, not value
  });
});

describe("search: regex", () => {
  it("matches key or value by pattern", () => {
    expect(search(doc, "^name$", "regex")).toEqual([
      "$.name",
      "$.users[0].name",
      "$.users[1].name",
    ]);
    expect(search(doc, "ad(a|die)", "regex")).toEqual(["$.name", "$.nickname"]);
  });
  it("invalid regex → no matches (no throw)", () => {
    expect(search(doc, "(", "regex")).toEqual([]);
  });
});

describe("search: document order", () => {
  it("returns ids in pre-order document order", () => {
    const results = search(doc, "a", "keys"); // name, age(no 'a'? has 'a'), active, ... check order
    // ordering is document order regardless of which keys match
    const positions = results.map((id) => [...doc.nodes.keys()].indexOf(id));
    const sorted = [...positions].sort((x, y) => x - y);
    expect(positions).toEqual(sorted);
  });
});
