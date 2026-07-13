import type { LucideIcon } from "lucide-react";

export type FeatureFlag = "enabled" | "disabled" | "hidden" | "beta" | "premium" | "coming-soon" | "experimental";

export type ModuleRole =
  | "owner"
  | "admin"
  | "finance_manager"
  | "accountant"
  | "sales_manager"
  | "purchase_manager"
  | "warehouse_manager"
  | "cashier"
  | "auditor"
  | "readonly";

export interface QuickAction {
  id: string;
  label: string;
  to: string;
  icon?: LucideIcon;
  keywords?: string[];
}

export interface NavModule {
  id: string;
  label: string;
  to: string;
  icon: LucideIcon;
  categoryId: string;
  subcategory?: string;
  order?: number;
  badge?: string;
  featureFlag?: FeatureFlag;
  roles?: ModuleRole[]; // if omitted, visible to all authenticated
  keywords?: string[];
  quickActions?: QuickAction[];
  description?: string;
}

export interface NavCategory {
  id: string;
  label: string;
  icon: LucideIcon;
  order: number;
  roles?: ModuleRole[];
}

const categories: NavCategory[] = [];
const modules: NavModule[] = [];

export function registerCategory(cat: NavCategory) {
  if (!categories.find((c) => c.id === cat.id)) categories.push(cat);
}
export function registerModule(mod: NavModule) {
  if (!modules.find((m) => m.id === mod.id)) modules.push(mod);
}
export function registerModules(mods: NavModule[]) {
  mods.forEach(registerModule);
}

export function getCategories(): NavCategory[] {
  return [...categories].sort((a, b) => a.order - b.order);
}
export function getModules(): NavModule[] {
  return [...modules];
}

export function isModuleVisible(mod: NavModule, role: string | null): boolean {
  if (mod.featureFlag === "hidden" || mod.featureFlag === "disabled" || mod.featureFlag === "coming-soon") return false;
  if (!mod.roles || mod.roles.length === 0) return true;
  if (!role) return false;
  if (role === "owner" || role === "admin") return true;
  return mod.roles.includes(role as ModuleRole);
}

export function getVisibleModulesByCategory(role: string | null) {
  const cats = getCategories();
  return cats
    .map((cat) => ({
      category: cat,
      modules: modules
        .filter((m) => m.categoryId === cat.id && isModuleVisible(m, role))
        .sort((a, b) => (a.order ?? 100) - (b.order ?? 100)),
    }))
    .filter((g) => g.modules.length > 0);
}

export function getAllQuickActions(role: string | null): QuickAction[] {
  const out: QuickAction[] = [];
  for (const m of modules) {
    if (!isModuleVisible(m, role)) continue;
    if (m.quickActions) out.push(...m.quickActions);
  }
  return out;
}
