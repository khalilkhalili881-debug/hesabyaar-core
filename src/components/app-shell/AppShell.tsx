import { useEffect, useState, type ReactNode } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Menu, PanelLeft, Search, Building2 } from "lucide-react";
import { BrandLogo } from "@/components/ui/brand-logo";
import { useActiveCompany } from "@/lib/active-company";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { OfflineBar } from "./OfflineBar";
import { PageNavBar } from "./PageNavBar";
import { useBranding } from "@/lib/branding/hooks";
import { cn } from "@/lib/utils";

import "@/lib/navigation/modules";
import { EnterpriseSidebar } from "./EnterpriseSidebar";
import { CommandPalette } from "./CommandPalette";
import { AutoBreadcrumbs } from "./AutoBreadcrumbs";
import { QuickActionsMenu } from "./QuickActionsMenu";
import { NotificationCenter } from "./NotificationCenter";
import { UserMenu } from "./UserMenu";
import { StatusBadgeBar } from "./StatusBadgeBar";
import { AnnouncementBanner } from "./AnnouncementBanner";
import { getModules } from "@/lib/navigation/registry";
import { useRecent, useMostUsed } from "@/lib/navigation/user-prefs";
import { KeyboardShortcutsDialog } from "./KeyboardShortcutsDialog";

const COLLAPSE_KEY = "hy_sidebar_collapsed";

function usePathnameRecent() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { push } = useRecent();
  const { bump } = useMostUsed();
  useEffect(() => {
    const mod = getModules()
      .filter((m) => pathname === m.to || pathname.startsWith(m.to + "/"))
      .sort((a, b) => b.to.length - a.to.length)[0];
    if (mod) {
      push({ path: mod.to, label: mod.label, visitedAt: Date.now() });
      bump({ path: mod.to, label: mod.label });
    }
  }, [pathname, push, bump]);
}


export function AppShell({ children }: { children: ReactNode }) {
  const { companies, branches, companyId, branchId, setCompanyId, setBranchId, hasNoCompanies } =
    useActiveCompany();
  const brand = useBranding();
  const activeCompanyName =
    companies.find((c) => c.company_id === companyId)?.companies?.name ?? (brand.logoDataUrl ? brand.companyName : "");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState<boolean>(false);
  const [hydrated, setHydrated] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  usePathnameRecent();

  useEffect(() => {
    setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1");
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(COLLAPSE_KEY, collapsed ? "1" : "0");
  }, [collapsed, hydrated]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTyping = !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "b") {
        e.preventDefault();
        setCollapsed((v) => !v);
      }
      if (!isTyping && e.key === "?") {
        e.preventDefault();
        setShortcutsOpen((v) => !v);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);


  if (hasNoCompanies) return <OnboardingGate>{children}</OnboardingGate>;

  return (
    <div className="flex min-h-dvh w-full bg-background">
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r transition-[width] duration-200 lg:block",
          collapsed ? "w-14" : "w-64",
        )}
      >
        <EnterpriseSidebar collapsed={collapsed} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b bg-card px-3 lg:px-4">
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0" aria-describedby={undefined}>
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <EnterpriseSidebar onNav={() => setMobileOpen(false)} />
            </SheetContent>
          </Sheet>

          <Button
            variant="ghost"
            size="icon"
            className="hidden lg:inline-flex"
            onClick={() => setCollapsed((v) => !v)}
            aria-label="Toggle sidebar"
          >
            <PanelLeft className="h-4 w-4" />
          </Button>

          {brand.logoDataUrl ? (
            <img src={brand.logoDataUrl} alt="" className="h-7 w-7 shrink-0 rounded object-contain" />
          ) : (
            <BrandLogo variant="mark" className="h-6 w-7 lg:hidden" />
          )}
          {activeCompanyName ? (
            <span className="max-w-[9rem] truncate text-sm font-semibold sm:max-w-[14rem]">{activeCompanyName}</span>
          ) : null}
          <div className="flex-1 md:hidden" />
          <div className="hidden min-w-0 flex-1 md:block">
            <AutoBreadcrumbs />
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setPaletteOpen(true)}
            className="hidden gap-2 text-xs text-muted-foreground md:inline-flex"
          >
            <Search className="h-3.5 w-3.5" />
            <span>Search</span>
            <kbd className="pointer-events-none ml-2 hidden h-5 select-none items-center gap-1 rounded border bg-muted px-1.5 font-mono text-[10px] font-medium opacity-100 lg:inline-flex">
              ⌘K
            </kbd>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setPaletteOpen(true)}
            aria-label="Search"
          >
            <Search className="h-4 w-4" />
          </Button>

          <div className="hidden items-center gap-1.5 sm:flex">
            <Building2 className="h-4 w-4 text-muted-foreground" />
            <Select value={companyId ?? undefined} onValueChange={setCompanyId}>
              <SelectTrigger className="h-8 w-[140px] text-xs lg:w-[180px]">
                <SelectValue placeholder="Company" />
              </SelectTrigger>
              <SelectContent>
                {companies.map((c) => (
                  <SelectItem key={c.company_id} value={c.company_id}>
                    {c.companies?.name ?? "Untitled"}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={branchId ?? undefined} onValueChange={setBranchId}>
              <SelectTrigger className="h-8 w-[110px] text-xs lg:w-[150px]">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                {branches.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <LanguageSwitcher />
          <StatusBadgeBar className="hidden md:flex" />
          <StatusBadgeBar className="flex md:hidden" compact />
          <QuickActionsMenu />
          <NotificationCenter />
          <UserMenu />
        </header>

        <main className="flex-1 px-3 py-4 sm:px-6 sm:py-6 lg:px-8">
          <OfflineBar />
          <AnnouncementBanner />
          <div className="mx-auto w-full max-w-[1440px]"><PageNavBar />{children}</div>
        </main>
      </div>

      <CommandPalette open={paletteOpen} onOpenChange={setPaletteOpen} />
      <KeyboardShortcutsDialog open={shortcutsOpen} onOpenChange={setShortcutsOpen} />
    </div>
  );
}


function OnboardingGate({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  if (pathname === "/onboarding") return <div className="min-h-dvh bg-muted/30">{children}</div>;
  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-lg border bg-background p-6 text-center shadow-sm">
        <BrandLogo className="mx-auto mb-6 h-9" />
        <h2 className="text-lg font-semibold">Welcome to eKhata</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Let's set up your first company to get started.
        </p>
        <Link
          to="/onboarding"
          className="mt-4 inline-flex h-10 items-center justify-center rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground hover:bg-primary/90"
        >
          Create company
        </Link>
      </div>
    </div>
  );
}
