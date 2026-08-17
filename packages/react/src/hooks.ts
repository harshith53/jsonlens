import { useContext, useSyncExternalStore } from "react";
import type { LensController, LensState } from "@jsonlens/core";
import { LensContext } from "./context.js";

/** Access the current lens controller. Throws if used outside <JsonLens>. */
export function useLensController(): LensController {
  const controller = useContext(LensContext);
  if (!controller) {
    throw new Error("useLensController must be used within <JsonLens>");
  }
  return controller;
}

/**
 * Subscribe to a slice of lens state. The selector MUST return a stable
 * reference between changes (e.g. `s => s.expandedIds`, `s => s.doc`) — returning
 * a freshly-built object/array every call breaks useSyncExternalStore. Derive
 * computed values (like flattened rows) with useMemo in the component instead.
 */
export function useLensState<T>(selector: (state: LensState) => T): T {
  const { store } = useLensController();
  return useSyncExternalStore(
    store.subscribe,
    () => selector(store.getState()),
    () => selector(store.getState()),
  );
}
