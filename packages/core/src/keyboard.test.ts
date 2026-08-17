import { describe, expect, it } from "vitest";
import { type KeyEventLike, createKeymap, defaultKeymap } from "./keyboard.js";

const ev = (over: Partial<KeyEventLike>): KeyEventLike => ({
  key: "",
  ctrl: false,
  meta: false,
  shift: false,
  alt: false,
  ...over,
});

describe("createKeymap.resolve", () => {
  const km = createKeymap([
    { combo: "mod+f", action: "search" },
    { combo: "mod+shift+c", action: "copyPath" },
    { combo: "mod+c", action: "copyValue" },
    { combo: "enter", action: "expand" },
  ]);

  it("matches mod via meta OR ctrl", () => {
    expect(km.resolve(ev({ key: "f", meta: true }))).toBe("search");
    expect(km.resolve(ev({ key: "f", ctrl: true }))).toBe("search");
  });

  it("distinguishes shift combos", () => {
    expect(km.resolve(ev({ key: "c", meta: true }))).toBe("copyValue");
    expect(km.resolve(ev({ key: "c", meta: true, shift: true }))).toBe("copyPath");
  });

  it("matches plain keys without modifiers", () => {
    expect(km.resolve(ev({ key: "Enter" }))).toBe("expand"); // case-insensitive
  });

  it("returns null when nothing matches", () => {
    expect(km.resolve(ev({ key: "x", meta: true }))).toBeNull();
    expect(km.resolve(ev({ key: "f" }))).toBeNull(); // needs mod
  });
});

describe("defaultKeymap", () => {
  it("wires the v1 shortcuts", () => {
    const km = defaultKeymap();
    expect(km.resolve(ev({ key: "f", meta: true }))).toBe("search");
    expect(km.resolve(ev({ key: "c", ctrl: true, shift: true }))).toBe("copyPath");
    expect(km.resolve(ev({ key: "ArrowDown" }))).toBe("selectNext");
    expect(km.resolve(ev({ key: "Backspace" }))).toBe("collapse");
  });
});
