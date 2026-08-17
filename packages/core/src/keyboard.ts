/**
 * Keyboard engine — maps key combos to action names. Framework-free: the UI
 * feeds it DOM key events and dispatches the resolved action. See docs/LLD.md §8.
 *
 * Combo syntax: "mod+shift+c", "mod+f", "enter", "arrowdown".
 *   mod  = Cmd on macOS / Ctrl elsewhere (matched as meta OR ctrl).
 */

export interface Shortcut {
  combo: string;
  action: string;
}

/** Normalized key-event shape the resolver understands (framework-agnostic). */
export interface KeyEventLike {
  key: string;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
}

interface ParsedCombo {
  mod: boolean;
  shift: boolean;
  alt: boolean;
  key: string;
  action: string;
}

function parse(shortcut: Shortcut): ParsedCombo {
  const parts = shortcut.combo.toLowerCase().split("+");
  const key = parts[parts.length - 1] ?? "";
  return {
    mod: parts.includes("mod"),
    shift: parts.includes("shift"),
    alt: parts.includes("alt"),
    key,
    action: shortcut.action,
  };
}

export interface Keymap {
  /** Resolve an event to an action name, or null if nothing matches. */
  resolve(event: KeyEventLike): string | null;
  /** The shortcuts backing this keymap. */
  shortcuts: readonly Shortcut[];
}

export function createKeymap(shortcuts: readonly Shortcut[]): Keymap {
  const parsed = shortcuts.map(parse);
  return {
    shortcuts,
    resolve(event) {
      const mod = event.meta || event.ctrl;
      const key = event.key.toLowerCase();
      for (const c of parsed) {
        if (c.mod === mod && c.shift === event.shift && c.alt === event.alt && c.key === key) {
          return c.action;
        }
      }
      return null;
    },
  };
}

/** The v1 default keymap. Action names are dispatched by the React layer. */
export const DEFAULT_SHORTCUTS: readonly Shortcut[] = [
  { combo: "mod+f", action: "search" },
  { combo: "mod+c", action: "copyValue" },
  { combo: "mod+shift+c", action: "copyPath" },
  { combo: "enter", action: "expand" },
  { combo: "backspace", action: "collapse" },
  { combo: "arrowdown", action: "selectNext" },
  { combo: "arrowup", action: "selectPrev" },
  { combo: "mod+k", action: "commandPalette" }, // reserved (v2)
];

/** Convenience: a keymap preloaded with the v1 defaults. */
export function defaultKeymap(): Keymap {
  return createKeymap(DEFAULT_SHORTCUTS);
}
