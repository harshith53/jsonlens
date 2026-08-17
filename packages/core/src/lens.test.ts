import { describe, expect, it } from "vitest";
import { loadSync } from "./parser.js";
import { createLens } from "./lens.js";

const makeLens = () => createLens(loadSync({ users: [{ name: "Ada" }], count: 2 }));

describe("createLens: initial state", () => {
  it("expands the root by default", () => {
    const lens = makeLens();
    expect(lens.store.getState().expandedIds.has("$")).toBe(true);
    expect(lens.getRows().map((r) => r.id)).toEqual(["$", "$.users", "$.count"]);
  });

  it("respects expandRoot: false", () => {
    const lens = createLens(loadSync({ a: 1 }), { expandRoot: false });
    expect(lens.getRows().map((r) => r.id)).toEqual(["$"]);
  });

  it("defaultExpandDepth expands containers below the given depth", () => {
    const data = { a: { b: { c: 1 } } };
    expect(
      createLens(loadSync(data), { defaultExpandDepth: 0 })
        .getRows()
        .map((r) => r.id),
    ).toEqual(["$"]);
    expect(
      createLens(loadSync(data), { defaultExpandDepth: 2 })
        .getRows()
        .map((r) => r.id),
    ).toEqual(["$", "$.a", "$.a.b"]);
  });

  it("defaults theme to github, honors override", () => {
    expect(makeLens().store.getState().theme).toBe("github");
    expect(createLens(loadSync({}), { theme: "dracula" }).store.getState().theme).toBe("dracula");
  });
});

describe("createLens: expand/collapse actions", () => {
  it("toggle opens then closes a container immutably", () => {
    const lens = makeLens();
    const before = lens.store.getState().expandedIds;
    lens.toggle("$.users");
    const after = lens.store.getState().expandedIds;
    expect(after).not.toBe(before); // new set, not mutated
    expect(after.has("$.users")).toBe(true);
    lens.toggle("$.users");
    expect(lens.store.getState().expandedIds.has("$.users")).toBe(false);
  });

  it("expandAll reveals every node; collapseAll shows only root", () => {
    const lens = makeLens();
    lens.expandAll();
    expect(lens.getRows()).toHaveLength(lens.store.getState().doc.nodeCount);
    lens.collapseAll();
    expect(lens.getRows().map((r) => r.id)).toEqual(["$"]);
  });
});

describe("createLens: selection", () => {
  it("selectNext/Prev walk visible rows and notify subscribers", () => {
    const lens = makeLens();
    const seen: (string | null)[] = [];
    lens.store.subscribe(() => seen.push(lens.store.getState().selectedId));

    lens.selectNext(); // null -> "$"
    lens.selectNext(); // "$" -> "$.users"
    lens.selectPrev(); // "$.users" -> "$"

    expect(seen).toEqual(["$", "$.users", "$"]);
  });
});

describe("createLens: search", () => {
  const deep = () => createLens(loadSync({ a: { b: { name: "target" } }, c: 1 }));

  it("setSearch stores query/mode and computes matchIds", () => {
    const lens = makeLens();
    lens.setSearch("ada", "values");
    const s = lens.store.getState().search;
    expect(s).toMatchObject({ query: "ada", mode: "values" });
    expect(s.matchIds).toEqual(["$.users[0].name"]); // "Ada"
    expect(s.activeMatch).toBe(0);
  });

  it("reveals matches by expanding their ancestors", () => {
    const lens = deep();
    lens.collapseAll();
    lens.setSearch("target", "values");
    const rows = lens.getRows().map((r) => r.id);
    // The deep match is now visible because ancestors were expanded.
    expect(rows).toContain("$.a.b.name");
    expect(lens.store.getState().selectedId).toBe("$.a.b.name");
  });

  it("no matches → activeMatch -1, selection unchanged", () => {
    const lens = makeLens();
    lens.select("$.count");
    lens.setSearch("zzz", "values");
    expect(lens.store.getState().search.activeMatch).toBe(-1);
    expect(lens.store.getState().selectedId).toBe("$.count");
  });

  it("nextMatch/prevMatch cycle through matches and move selection", () => {
    const lens = createLens(loadSync({ a: "x", b: "x", c: "x" }));
    lens.setSearch("x", "values"); // matches a,b,c ; active 0 = $.a
    expect(lens.store.getState().selectedId).toBe("$.a");
    lens.nextMatch();
    expect(lens.store.getState().selectedId).toBe("$.b");
    lens.nextMatch();
    lens.nextMatch(); // wraps back to $.a
    expect(lens.store.getState().selectedId).toBe("$.a");
    lens.prevMatch(); // wraps to last
    expect(lens.store.getState().selectedId).toBe("$.c");
  });

  it("reveals only the active match by default, then reveals next match on navigation", () => {
    const lens = createLens(
      loadSync({
        left: { value: "x" },
        right: { value: "x" },
      }),
    );
    lens.collapseAll();

    lens.setSearch("x", "values");
    let rows = lens.getRows().map((r) => r.id);
    expect(rows).toContain("$.left.value");
    expect(rows).not.toContain("$.right.value");

    lens.nextMatch();
    rows = lens.getRows().map((r) => r.id);
    expect(rows).toContain("$.right.value");
  });

  it("supports reveal-all search mode", () => {
    const lens = createLens(
      loadSync({
        left: { value: "x" },
        right: { value: "x" },
      }),
      { revealMatches: "all" },
    );
    lens.collapseAll();

    lens.setSearch("x", "values");
    const rows = lens.getRows().map((r) => r.id);
    expect(rows).toContain("$.left.value");
    expect(rows).toContain("$.right.value");
  });
});

describe("createLens: theme setter", () => {
  it("setTheme updates theme", () => {
    const lens = makeLens();
    lens.setTheme("nord");
    expect(lens.store.getState().theme).toBe("nord");
  });
});
