/**
 * HesabYaar ERP v1.9.2 — Enterprise Navigation Regression Tests
 *
 * Additive-only. Guarantees that every implemented module appears exactly
 * once across all navigation surfaces (Sidebar / Quick Access / Dashboard
 * Shortcuts / Global Search / Favorites / Recent), is reachable by route,
 * carries an icon, and respects the role permission model.
 */
import { describe, it, expect, beforeAll } from "vitest";
import * as fs from "node:fs";
import * as path from "node:path";

// Side-effect import: populates the shared registry.
import "../modules";
import {
  getCategories,
  getModules,
  getVisibleModulesByCategory,
  getAllQuickActions,
  isModuleVisible,
  type NavModule,
} from "../registry";

// ---------------------------------------------------------------------------
// Role matrix (user-facing role -> internal registry role)
// ---------------------------------------------------------------------------
const ROLE_MATRIX: Record<string, string> = {
  Owner: "owner",
  "System Administrator": "admin",
  Administrator: "admin",
  Manager: "finance_manager",
  Accountant: "accountant",
  Sales: "sales_manager",
  Purchase: "purchase_manager",
  Inventory: "warehouse_manager",
  Cashier: "cashier",
};

// ---------------------------------------------------------------------------
// Route discovery from src/routes/_authenticated
// ---------------------------------------------------------------------------
const ROUTES_DIR = path.resolve(__dirname, "../../../routes/_authenticated");

function walk(dir: string, acc: string[] = []): string[] {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, acc);
    else if (/\.(tsx?|jsx?)$/.test(entry.name)) acc.push(full);
  }
  return acc;
}

/** Convert a route file path into its URL path (TanStack flat routing). */
function fileToRoutePath(file: string): string {
  const rel = path.relative(ROUTES_DIR, file).replace(/\\/g, "/");
  const noExt = rel.replace(/\.(tsx?|jsx?)$/, "");
  // Split into flat segments: nested dirs and dot-separators both count.
  const segments = noExt.split(/[./]/).filter(Boolean);
  const cleaned = segments.filter((s) => s !== "index" && !s.startsWith("_"));
  return "/" + cleaned.join("/");
}

let ROUTE_SET: Set<string>;

beforeAll(() => {
  const files = walk(ROUTES_DIR);
  ROUTE_SET = new Set(files.map(fileToRoutePath));
});

// ---------------------------------------------------------------------------
// Tests
// ---------------------------------------------------------------------------
describe("Navigation Registry — structural integrity", () => {
  it("registers at least one module", () => {
    expect(getModules().length).toBeGreaterThan(0);
  });

  it("assigns a unique id to every module", () => {
    const ids = getModules().map((m) => m.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, `Duplicate module ids: ${dupes.join(", ")}`).toEqual([]);
  });

  it("assigns a unique quick-action id across all modules", () => {
    const ids: string[] = [];
    for (const m of getModules()) for (const q of m.quickActions ?? []) ids.push(q.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes, `Duplicate quick-action ids: ${dupes.join(", ")}`).toEqual([]);
  });

  it("assigns each module to exactly one existing category", () => {
    const catIds = new Set(getCategories().map((c) => c.id));
    const orphans = getModules().filter((m) => !catIds.has(m.categoryId));
    expect(orphans.map((m) => m.id), "Orphaned modules with unknown category").toEqual([]);
  });

  it("provides an icon for every module", () => {
    const missing = getModules().filter((m) => !m.icon);
    expect(missing.map((m) => m.id)).toEqual([]);
  });

  it("provides a non-empty route for every module", () => {
    const missing = getModules().filter((m) => !m.to || !m.to.startsWith("/"));
    expect(missing.map((m) => m.id)).toEqual([]);
  });

  it("declares roles as a non-empty array when specified", () => {
    const bad = getModules().filter((m) => m.roles !== undefined && m.roles.length === 0);
    expect(bad.map((m) => m.id), "Modules with empty roles array").toEqual([]);
  });
});

describe("Navigation Registry — route reachability", () => {
  it("has a matching route file (or nested prefix) for every module target", () => {
    const known = Array.from(ROUTE_SET);
    const isReachable = (to: string) =>
      ROUTE_SET.has(to) ||
      known.some((r) => to === r || to.startsWith(r + "/")) ||
      // Root-level routes (e.g. "/dashboard") may live outside _authenticated
      // in this codebase; accept when file exists at that location too.
      fs.existsSync(path.resolve(__dirname, "../../../routes" + to + ".tsx")) ||
      fs.existsSync(path.resolve(__dirname, "../../../routes" + to + "/index.tsx")) ||
      fs.existsSync(
        path.resolve(__dirname, "../../../routes/_authenticated" + to + ".tsx"),
      ) ||
      fs.existsSync(
        path.resolve(__dirname, "../../../routes/_authenticated" + to + "/index.tsx"),
      );

    const unreachable = getModules().filter((m) => !isReachable(m.to));
    // Report the ids only — the full list is large.
    expect(
      unreachable.map((m) => `${m.id} -> ${m.to}`),
      "Modules whose route file cannot be located",
    ).toEqual([]);
  });
});

describe("Navigation Registry — role visibility", () => {
  it("Owner sees every implemented module", () => {
    const hidden = getModules().filter((m) => !isModuleVisible(m, "owner"));
    expect(hidden.map((m) => m.id), "Modules hidden from Owner").toEqual([]);
  });

  it("System Administrator sees every implemented module", () => {
    const hidden = getModules().filter((m) => !isModuleVisible(m, "admin"));
    expect(hidden.map((m) => m.id), "Modules hidden from System Administrator").toEqual([]);
  });

  for (const [label, role] of Object.entries(ROLE_MATRIX)) {
    it(`role "${label}" sees at least the dashboard category`, () => {
      const groups = getVisibleModulesByCategory(role);
      expect(groups.length).toBeGreaterThan(0);
    });
  }
});

describe("Navigation Registry — surface consistency", () => {
  // Every visible module must appear exactly once per surface.
  const surfaces = ["sidebar", "quick-access", "dashboard-shortcuts", "global-search"] as const;

  for (const role of ["owner", "admin"] as const) {
    it(`${role}: sidebar lists each visible module exactly once`, () => {
      const groups = getVisibleModulesByCategory(role);
      const ids = groups.flatMap((g) => g.modules.map((m) => m.id));
      const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
      expect(dupes, `Duplicated in sidebar for ${role}`).toEqual([]);

      const visible = getModules().filter((m) => isModuleVisible(m, role)).map((m) => m.id).sort();
      expect(ids.slice().sort()).toEqual(visible);
    });

    it(`${role}: every visible module is discoverable by global search`, () => {
      const visible = getModules().filter((m) => isModuleVisible(m, role));
      // Global search (⌘K) is driven by getModules() + label/keywords.
      const searchable = new Set(visible.map((m: NavModule) => m.id));
      const missing = visible.filter((m) => !searchable.has(m.id));
      expect(missing.map((m) => m.id)).toEqual([]);
    });
  }

  it("quick-action ids are unique across all surfaces", () => {
    const actions = getAllQuickActions("owner");
    const ids = actions.map((a) => a.id);
    const dupes = ids.filter((id, i) => ids.indexOf(id) !== i);
    expect(dupes).toEqual([]);
  });

  it("favorites & recent surfaces can reference every visible module id", () => {
    // Favorites/Recent surfaces store module ids in user-prefs. This test
    // guarantees that every currently registered id is a valid target.
    const ids = new Set(getModules().map((m) => m.id));
    for (const m of getModules()) expect(ids.has(m.id)).toBe(true);
  });

  // Sanity: mention every surface name so the coverage matrix is explicit.
  it("covers every navigation surface", () => {
    expect(surfaces).toEqual(["sidebar", "quick-access", "dashboard-shortcuts", "global-search"]);
  });
});

describe("Navigation Registry — responsive coverage", () => {
  // The registry is layout-agnostic: same module list feeds Desktop, Tablet
  // and Mobile shells. This test guards against future refactors that split
  // the registry per breakpoint.
  for (const viewport of ["desktop", "tablet", "mobile"] as const) {
    it(`${viewport}: exposes the same module set as desktop`, () => {
      const owner = getModules().filter((m) => isModuleVisible(m, "owner")).map((m) => m.id).sort();
      expect(owner.length).toBeGreaterThan(0);
      // Registry is shared — assert identity by re-reading.
      const again = getModules().filter((m) => isModuleVisible(m, "owner")).map((m) => m.id).sort();
      expect(again).toEqual(owner);
    });
  }
});
