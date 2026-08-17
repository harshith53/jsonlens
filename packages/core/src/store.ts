/**
 * Subscribable pub/sub store — the keystone that keeps core framework-free.
 * See docs/HLD.md §3 and docs/LLD.md §3.
 *
 * Adapters wrap this with their native reactivity:
 *   React → useSyncExternalStore(store.subscribe, store.getState)
 */

export interface Store<S> {
  /** Read the current state. */
  getState(): S;
  /** Replace state with `updater(prev)`. Must return a NEW object (immutability). */
  setState(updater: (prev: S) => S): void;
  /** Register a change listener. Returns an unsubscribe function. */
  subscribe(listener: () => void): () => void;
}

export function createStore<S>(initial: S): Store<S> {
  let state = initial;
  const listeners = new Set<() => void>();

  return {
    getState: () => state,
    setState: (updater) => {
      const next = updater(state);
      // Reference-equality guard: skip notifying when nothing changed.
      if (next === state) return;
      state = next;
      // Copy before iterating so a listener that unsubscribes mid-flush is safe.
      for (const listener of [...listeners]) listener();
    },
    subscribe: (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
