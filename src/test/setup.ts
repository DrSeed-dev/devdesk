import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";

// jsdom is a simulated browser, so a few browser features are missing.
// These small stand-ins let the app run inside tests.
beforeEach(() => {
  window.matchMedia = vi.fn().mockImplementation(() => ({
    matches: false,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
  }));

  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );

  window.HTMLElement.prototype.scrollIntoView = vi.fn();

  // No test should reach the real internet. Weather and GitHub lookups fail
  // quietly, which is also a good test of their error states.
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => ({ ok: false, status: 500, json: async () => ({}) })),
  );
});

// Every test starts with a clean browser: no saved data, no theme, no leftovers.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  sessionStorage.clear();
  document.documentElement.className = "";
  document.documentElement.removeAttribute("data-dark-theme");
  document.documentElement.removeAttribute("data-light-theme");
  window.history.pushState({}, "", "/");
});
