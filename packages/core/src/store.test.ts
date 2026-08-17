import { describe, expect, it, vi } from "vitest";
import { createStore } from "./store.js";

describe("createStore", () => {
  it("returns the current state", () => {
    const store = createStore({ count: 0 });
    expect(store.getState().count).toBe(0);
  });

  it("setState replaces state and notifies subscribers", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState((s) => ({ count: s.count + 1 }));

    expect(store.getState().count).toBe(1);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("does not notify when the updater returns the same reference", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    store.subscribe(listener);

    store.setState((s) => s); // no change

    expect(listener).not.toHaveBeenCalled();
  });

  it("unsubscribe stops further notifications", () => {
    const store = createStore({ count: 0 });
    const listener = vi.fn();
    const unsubscribe = store.subscribe(listener);

    store.setState((s) => ({ count: s.count + 1 }));
    unsubscribe();
    store.setState((s) => ({ count: s.count + 1 }));

    expect(listener).toHaveBeenCalledTimes(1);
  });

  it("supports multiple independent subscribers", () => {
    const store = createStore({ count: 0 });
    const a = vi.fn();
    const b = vi.fn();
    store.subscribe(a);
    store.subscribe(b);

    store.setState((s) => ({ count: s.count + 1 }));

    expect(a).toHaveBeenCalledTimes(1);
    expect(b).toHaveBeenCalledTimes(1);
  });

  it("is safe when a listener unsubscribes during a flush", () => {
    const store = createStore({ count: 0 });
    const calls: string[] = [];
    const unsubA = store.subscribe(() => {
      calls.push("a");
      unsubA(); // remove self mid-flush
    });
    store.subscribe(() => calls.push("b"));

    store.setState(() => ({ count: 1 }));
    store.setState(() => ({ count: 2 }));

    // 'a' fires once (first flush), 'b' fires both times.
    expect(calls).toEqual(["a", "b", "b"]);
  });
});
