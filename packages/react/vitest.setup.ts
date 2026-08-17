import { afterEach } from "vitest";
import { cleanup } from "@testing-library/react";

// Unmount rendered trees between tests (globals are off, so RTL's auto-cleanup
// isn't registered automatically).
afterEach(cleanup);

// jsdom has no layout engine. @tanstack/react-virtual (virtual-core) measures
// elements via offsetWidth/offsetHeight and observes size via ResizeObserver —
// both absent/zero in jsdom. Polyfill them so the virtualizer renders rows.

// 1) Give every element a non-zero box. virtual-core reads offsetWidth/Height
//    for both the scroll rect and per-row measurement.
Object.defineProperty(HTMLElement.prototype, "offsetWidth", {
  configurable: true,
  get: () => 800,
});
Object.defineProperty(HTMLElement.prototype, "offsetHeight", {
  configurable: true,
  get: () => 400,
});

// 2) ResizeObserver that fires its callback on observe() so the virtualizer
//    picks up the (now non-zero) rect immediately.
class ResizeObserverMock {
  private cb: ResizeObserverCallback;
  constructor(cb: ResizeObserverCallback) {
    this.cb = cb;
  }
  observe(el: Element): void {
    this.cb([{ target: el } as unknown as ResizeObserverEntry], this as unknown as ResizeObserver);
  }
  unobserve(): void {}
  disconnect(): void {}
}
globalThis.ResizeObserver = ResizeObserverMock as unknown as typeof ResizeObserver;

if (!Element.prototype.scrollTo) {
  Element.prototype.scrollTo = () => {};
}
