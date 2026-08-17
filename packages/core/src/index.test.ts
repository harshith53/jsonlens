import { describe, expect, it } from "vitest";
import { CORE_VERSION, createStore, load, loadSync } from "./index.js";

describe("@jsonlens/core public entry", () => {
  it("exposes version", () => {
    expect(CORE_VERSION).toBe("0.0.0");
  });

  it("re-exports the v1 engine surface", () => {
    expect(createStore).toBeTypeOf("function");
    expect(load).toBeTypeOf("function");
    expect(loadSync).toBeTypeOf("function");
  });
});
