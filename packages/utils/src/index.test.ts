import { describe, expect, it } from "vitest";
import { PKG, isPlainObject } from "./index.js";

describe("@jsonlens/utils", () => {
  it("exports package name", () => {
    expect(PKG).toBe("@jsonlens/utils");
  });

  it("isPlainObject distinguishes objects from arrays/null", () => {
    expect(isPlainObject({})).toBe(true);
    expect(isPlainObject([])).toBe(false);
    expect(isPlainObject(null)).toBe(false);
    expect(isPlainObject("x")).toBe(false);
  });
});
