import { describe, expect, it } from "vitest";
import { getTheme, themeVars, themes } from "./index.js";

const REQUIRED_VARS = [
  "--jsonlens-bg",
  "--jsonlens-fg",
  "--jsonlens-border",
  "--jsonlens-key",
  "--jsonlens-string",
  "--jsonlens-number",
  "--jsonlens-boolean",
  "--jsonlens-null",
  "--jsonlens-muted",
  "--jsonlens-chevron",
  "--jsonlens-selection",
  "--jsonlens-font",
  "--jsonlens-font-size",
] as const;

describe("@jsonlens/themes", () => {
  it("ships the built-in themes", () => {
    expect(Object.keys(themes)).toEqual(
      expect.arrayContaining(["github", "dracula", "nord", "tokyo-night"]),
    );
  });

  it("every theme defines every required variable with a non-empty value", () => {
    for (const [name, theme] of Object.entries(themes)) {
      for (const v of REQUIRED_VARS) {
        expect(theme.vars[v], `${name} missing ${v}`).toBeTruthy();
      }
    }
  });

  it("getTheme falls back to github for unknown names", () => {
    expect(getTheme("does-not-exist").name).toBe("github");
    expect(getTheme("dracula").name).toBe("dracula");
  });

  it("themeVars returns the variable map", () => {
    expect(themeVars("nord")["--jsonlens-bg"]).toBe("#2e3440");
  });
});
