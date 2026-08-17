/**
 * @jsonlens/themes — CSS-variable token sets.
 * A theme is a map of `--jsonlens-*` custom properties applied to the JSONLens
 * root element. Switching a theme swaps variable values → the browser recalcs
 * styles; no re-parse, no data re-render. See docs/PHASE-4-THEMES.md.
 */

/** The variables every theme must define. Components read these with fallbacks. */
export interface ThemeVars {
  "--jsonlens-bg": string;
  "--jsonlens-fg": string;
  "--jsonlens-border": string;
  "--jsonlens-key": string;
  "--jsonlens-string": string;
  "--jsonlens-number": string;
  "--jsonlens-boolean": string;
  "--jsonlens-null": string;
  "--jsonlens-muted": string;
  "--jsonlens-chevron": string;
  "--jsonlens-selection": string;
  "--jsonlens-font": string;
  "--jsonlens-font-size": string;
}

export interface ThemeTokens {
  name: string;
  /** true for dark themes (lets hosts set color-scheme / pick a matching page bg). */
  dark: boolean;
  vars: ThemeVars;
}

const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

export const github: ThemeTokens = {
  name: "github",
  dark: false,
  vars: {
    "--jsonlens-bg": "#ffffff",
    "--jsonlens-fg": "#1f2328",
    "--jsonlens-border": "#d0d7de",
    "--jsonlens-key": "#0550ae",
    "--jsonlens-string": "#0a3069",
    "--jsonlens-number": "#0550ae",
    "--jsonlens-boolean": "#8250df",
    "--jsonlens-null": "#6e7781",
    "--jsonlens-muted": "#6e7781",
    "--jsonlens-chevron": "#57606a",
    "--jsonlens-selection": "rgba(9,105,218,0.12)",
    "--jsonlens-font": MONO,
    "--jsonlens-font-size": "13px",
  },
};

export const dracula: ThemeTokens = {
  name: "dracula",
  dark: true,
  vars: {
    "--jsonlens-bg": "#282a36",
    "--jsonlens-fg": "#f8f8f2",
    "--jsonlens-border": "#44475a",
    "--jsonlens-key": "#8be9fd",
    "--jsonlens-string": "#f1fa8c",
    "--jsonlens-number": "#bd93f9",
    "--jsonlens-boolean": "#ff79c6",
    "--jsonlens-null": "#6272a4",
    "--jsonlens-muted": "#6272a4",
    "--jsonlens-chevron": "#bd93f9",
    "--jsonlens-selection": "rgba(189,147,249,0.22)",
    "--jsonlens-font": MONO,
    "--jsonlens-font-size": "13px",
  },
};

export const nord: ThemeTokens = {
  name: "nord",
  dark: true,
  vars: {
    "--jsonlens-bg": "#2e3440",
    "--jsonlens-fg": "#eceff4",
    "--jsonlens-border": "#3b4252",
    "--jsonlens-key": "#88c0d0",
    "--jsonlens-string": "#a3be8c",
    "--jsonlens-number": "#b48ead",
    "--jsonlens-boolean": "#ebcb8b",
    "--jsonlens-null": "#4c566a",
    "--jsonlens-muted": "#4c566a",
    "--jsonlens-chevron": "#81a1c1",
    "--jsonlens-selection": "rgba(136,192,208,0.20)",
    "--jsonlens-font": MONO,
    "--jsonlens-font-size": "13px",
  },
};

export const tokyoNight: ThemeTokens = {
  name: "tokyo-night",
  dark: true,
  vars: {
    "--jsonlens-bg": "#1a1b26",
    "--jsonlens-fg": "#c0caf5",
    "--jsonlens-border": "#292e42",
    "--jsonlens-key": "#7dcfff",
    "--jsonlens-string": "#9ece6a",
    "--jsonlens-number": "#ff9e64",
    "--jsonlens-boolean": "#bb9af7",
    "--jsonlens-null": "#565f89",
    "--jsonlens-muted": "#565f89",
    "--jsonlens-chevron": "#7aa2f7",
    "--jsonlens-selection": "rgba(122,162,247,0.20)",
    "--jsonlens-font": MONO,
    "--jsonlens-font-size": "13px",
  },
};

/** Theme registry keyed by name. */
export const themes: Record<string, ThemeTokens> = {
  github,
  dracula,
  nord,
  "tokyo-night": tokyoNight,
};

/** Look up a theme by name, falling back to github. */
export function getTheme(name: string): ThemeTokens {
  return themes[name] ?? github;
}

/** Convenience: theme name → the CSS-variable map to spread onto an element's style. */
export function themeVars(name: string): ThemeVars {
  return getTheme(name).vars;
}
