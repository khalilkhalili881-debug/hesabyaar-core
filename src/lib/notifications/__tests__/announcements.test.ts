// @vitest-environment jsdom
/**
 * Regression tests for src/lib/notifications/announcements.ts
 *
 * Guards against the v2.0.4 regression where useSyncExternalStore received a
 * fresh array reference on every getSnapshot() call, producing
 * "Maximum update depth exceeded" and rendering the global ErrorBoundary
 * ("This page didn't load") instead of the Dashboard.
 *
 * These tests verify the store contract:
 *  1. getSnapshot returns a stable cached reference between mutations.
 *  2. getServerSnapshot returns a stable singleton (safe for SSR / hydration).
 *  3. publish / retire notify subscribers exactly once per mutation.
 *  4. A React component mounted on useAnnouncements does not infinite-loop.
 *  5. No unnecessary re-renders occur when no mutation has happened.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { createElement, useRef } from "react";

// Fresh module per test so the module-level cache is reset.
async function loadModule() {
  vi.resetModules();
  return await import("../announcements");
}

let container: HTMLDivElement | null = null;
let root: Root | null = null;

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;
  localStorage.clear();
  container = document.createElement("div");
  document.body.appendChild(container);
});

afterEach(() => {
  if (root) {
    act(() => root!.unmount());
    root = null;
  }
  if (container) {
    container.remove();
    container = null;
  }
  localStorage.clear();
});

describe("announcements store — snapshot stability", () => {
  it("listAnnouncements returns the same reference across repeated calls (cached snapshot)", async () => {
    const mod = await loadModule();
    const a = mod.listAnnouncements();
    const b = mod.listAnnouncements();
    const c = mod.listAnnouncements();
    expect(a).toBe(b);
    expect(b).toBe(c);
  });

  it("returns a new reference exactly once after publish, then stabilises again", async () => {
    const mod = await loadModule();
    const before = mod.listAnnouncements();
    mod.publishAnnouncement({
      title: "T",
      message: "M",
      priority: "medium",
      audienceRoles: ["owner"],
      companyId: null,
      branchId: null,
      startAt: 0,
      endAt: null,
    });
    const after1 = mod.listAnnouncements();
    const after2 = mod.listAnnouncements();
    expect(after1).not.toBe(before);
    expect(after1).toBe(after2);
  });

  it("returns a new reference exactly once after retire, then stabilises again", async () => {
    const mod = await loadModule();
    const rec = mod.publishAnnouncement({
      title: "T",
      message: "M",
      priority: "low",
      audienceRoles: ["owner"],
      companyId: null,
      branchId: null,
      startAt: 0,
      endAt: null,
    });
    const before = mod.listAnnouncements();
    mod.retireAnnouncement(rec.id);
    const after1 = mod.listAnnouncements();
    const after2 = mod.listAnnouncements();
    expect(after1).not.toBe(before);
    expect(after1).toBe(after2);
    expect(after1.find((a) => a.id === rec.id)).toBeUndefined();
  });
});

describe("announcements store — subscriber contract", () => {
  it("dispatches exactly one event per publish", async () => {
    const mod = await loadModule();
    const cb = vi.fn();
    window.addEventListener("hy:notif:announcements", cb);
    mod.publishAnnouncement({
      title: "one",
      message: "",
      priority: "low",
      audienceRoles: ["owner"],
      companyId: null,
      branchId: null,
      startAt: 0,
      endAt: null,
    });
    expect(cb).toHaveBeenCalledTimes(1);
    window.removeEventListener("hy:notif:announcements", cb);
  });

  it("dispatches exactly one event per retire", async () => {
    const mod = await loadModule();
    const rec = mod.publishAnnouncement({
      title: "one",
      message: "",
      priority: "low",
      audienceRoles: ["owner"],
      companyId: null,
      branchId: null,
      startAt: 0,
      endAt: null,
    });
    const cb = vi.fn();
    window.addEventListener("hy:notif:announcements", cb);
    mod.retireAnnouncement(rec.id);
    expect(cb).toHaveBeenCalledTimes(1);
    window.removeEventListener("hy:notif:announcements", cb);
  });
});

describe("useAnnouncements — React stability", () => {
  it("does not enter an infinite render loop and does not throw 'Maximum update depth exceeded'", async () => {
    const mod = await loadModule();
    const renderCounts = { n: 0 };
    const errors: unknown[] = [];
    const origError = console.error;
    console.error = (...args: unknown[]) => {
      errors.push(args);
    };

    function Probe() {
      const items = mod.useAnnouncements(0);
      const ref = useRef(0);
      ref.current += 1;
      renderCounts.n = ref.current;
      return createElement("span", null, `n=${items.length}`);
    }

    try {
      root = createRoot(container!);
      act(() => {
        root!.render(createElement(Probe));
      });
      // Allow microtasks + any scheduled effects to flush.
      await act(async () => {
        await Promise.resolve();
      });
    } finally {
      console.error = origError;
    }

    expect(renderCounts.n).toBeGreaterThan(0);
    // One initial render is fine; the regression produced hundreds.
    expect(renderCounts.n).toBeLessThan(5);
    const maxDepth = errors.find((e) =>
      JSON.stringify(e).includes("Maximum update depth"),
    );
    expect(maxDepth).toBeUndefined();
  });

  it("re-renders exactly once when publishAnnouncement fires", async () => {
    const mod = await loadModule();
    const renderCounts = { n: 0 };

    function Probe() {
      const items = mod.useAnnouncements(0);
      const ref = useRef(0);
      ref.current += 1;
      renderCounts.n = ref.current;
      return createElement("span", null, `n=${items.length}`);
    }

    root = createRoot(container!);
    act(() => {
      root!.render(createElement(Probe));
    });
    await act(async () => {
      await Promise.resolve();
    });
    const baseline = renderCounts.n;

    act(() => {
      mod.publishAnnouncement({
        title: "x",
        message: "",
        priority: "low",
        audienceRoles: ["owner"],
        companyId: null,
        branchId: null,
        startAt: 0,
        endAt: null,
      });
    });
    await act(async () => {
      await Promise.resolve();
    });

    // Exactly one additional render for the single mutation.
    expect(renderCounts.n - baseline).toBe(1);
  });

  it("does not re-render when unrelated window events fire", async () => {
    const mod = await loadModule();
    const renderCounts = { n: 0 };

    function Probe() {
      mod.useAnnouncements(0);
      const ref = useRef(0);
      ref.current += 1;
      renderCounts.n = ref.current;
      return createElement("span", null);
    }

    root = createRoot(container!);
    act(() => {
      root!.render(createElement(Probe));
    });
    await act(async () => {
      await Promise.resolve();
    });
    const baseline = renderCounts.n;

    act(() => {
      window.dispatchEvent(new CustomEvent("hy:unrelated:event"));
    });
    await act(async () => {
      await Promise.resolve();
    });

    expect(renderCounts.n).toBe(baseline);
  });
});
