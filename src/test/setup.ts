import '@testing-library/jest-dom/vitest';
import { configure } from '@testing-library/react';
import { expect } from 'vitest';
import * as axeMatchers from 'vitest-axe/matchers';

expect.extend(axeMatchers);

// findBy* and waitFor give up after 1s by default. Radix tooltips open after a delay and the pickers render large trees, so
// with the test files running in parallel that is too tight and fails by timing, not by behaviour. Stays below testTimeout.
configure({ asyncUtilTimeout: 5000 });

// Node 25+ defines its own global localStorage and sessionStorage, which shadow jsdom's and are undefined unless Node runs with
// --localstorage-file. Point both back at the jsdom window's storage so tests behave the same on every Node version.
const jsdomWindow = (globalThis as { jsdom?: { window: Window } }).jsdom?.window;
if (jsdomWindow) {
  for (const key of ['localStorage', 'sessionStorage'] as const) {
    if (globalThis[key] === undefined) {
      Object.defineProperty(globalThis, key, {
        configurable: true,
        get: () => jsdomWindow[key],
      });
    }
  }
}

// jsdom has no PointerEvent; motion's press gesture (used by Button's whileTap) and the hold gestures need one.
if (typeof globalThis.PointerEvent === 'undefined') {
  class PointerEventPolyfill extends MouseEvent {
    pointerId = 1;
    pointerType = 'mouse';
    isPrimary = true;

    constructor(type: string, params: PointerEventInit = {}) {
      super(type, params);
      this.pointerId = params.pointerId ?? 1;
      this.pointerType = params.pointerType ?? 'mouse';
      this.isPrimary = params.isPrimary ?? true;
    }
  }

  globalThis.PointerEvent = PointerEventPolyfill as unknown as typeof PointerEvent;
}

// jsdom has no ResizeObserver; Tabs measures its list with one.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverPolyfill {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  globalThis.ResizeObserver = ResizeObserverPolyfill as unknown as typeof ResizeObserver;
}

// jsdom has no IntersectionObserver; components that animate only while in view (ShimmerText, charts) read it. Tests that need
// it to fire stub their own.
if (typeof globalThis.IntersectionObserver === 'undefined') {
  class IntersectionObserverPolyfill {
    observe() {}
    unobserve() {}
    disconnect() {}
    takeRecords() {
      return [];
    }
  }

  globalThis.IntersectionObserver =
    IntersectionObserverPolyfill as unknown as typeof IntersectionObserver;
}

// jsdom implements no pointer capture, scrollIntoView or element scrollTo or scrollBy, which Radix menus, the hold gestures and the
// time input's columns and Tabs call.
if (typeof Element !== 'undefined') {
  if (!Element.prototype.hasPointerCapture) Element.prototype.hasPointerCapture = () => false;
  if (!Element.prototype.setPointerCapture) Element.prototype.setPointerCapture = () => {};
  if (!Element.prototype.releasePointerCapture) Element.prototype.releasePointerCapture = () => {};
  if (!Element.prototype.scrollIntoView) Element.prototype.scrollIntoView = () => {};
  if (!Element.prototype.scrollTo) Element.prototype.scrollTo = () => {};
  if (!Element.prototype.scrollBy) Element.prototype.scrollBy = () => {};
}
// jsdom's window.scrollTo only logs "not implemented"; Radix dialogs call it while locking page scroll.
if (typeof window !== 'undefined') window.scrollTo = () => {};
