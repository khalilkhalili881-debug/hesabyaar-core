import { useNavigate } from "@tanstack/react-router";
import { useMemo } from "react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { Plus, Star, Clock, Flame } from "lucide-react";
import { getAllQuickActions, getModules, isModuleVisible } from "@/lib/navigation/registry";
import { useActiveCompany } from "@/lib/active-company";
import { useFavorites, useMostUsed, useRecent } from "@/lib/navigation/user-prefs";

export function QuickActionsMenu() {
  const { role } = useActiveCompany();
  const navigate = useNavigate();
  const actions = useMemo(() => getAllQuickActions(role), [role]);
  const { favorites } = useFavorites();
  const { recent } = useRecent();
  const { mostUsed } = useMostUsed(5);

  const visibleModules = useMemo(
    () => getModules().filter((m) => isModuleVisible(m, role)),
    [role],
  );
  const favModules = useMemo(
    () => favorites.map((p) => visibleModules.find((m) => m.to === p)).filter(Boolean) as typeof visibleModules,
    [favorites, visibleModules],
  );

  const showAny =
    actions.length > 0 || favModules.length > 0 || recent.length > 0 || mostUsed.length > 0;
  if (!showAny) return null;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size="sm" className="gap-1.5" aria-label="Quick access">
          <Plus className="h-4 w-4" />
          <span className="hidden sm:inline">Quick</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        {favModules.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Star className="h-3 w-3" /> Favorites
            </DropdownMenuLabel>
            {favModules.slice(0, 6).map((m) => (
              <DropdownMenuItem key={`fav-${m.id}`} onSelect={() => navigate({ to: m.to })}>
                <m.icon className="h-4 w-4" />
                {m.label}
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {mostUsed.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Flame className="h-3 w-3" /> Most Used
            </DropdownMenuLabel>
            {mostUsed.slice(0, 5).map((m) => (
              <DropdownMenuItem key={`mu-${m.path}`} onSelect={() => navigate({ to: m.path })}>
                <Flame className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{m.label}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">{m.count}×</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {recent.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Clock className="h-3 w-3" /> Recent
            </DropdownMenuLabel>
            {recent.slice(0, 5).map((r) => (
              <DropdownMenuItem key={`rc-${r.path}`} onSelect={() => navigate({ to: r.path })}>
                <Clock className="h-4 w-4 text-muted-foreground" />
                <span className="truncate">{r.label}</span>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
          </>
        )}

        {actions.length > 0 && (
          <>
            <DropdownMenuLabel className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              <Plus className="h-3 w-3" /> Create New
            </DropdownMenuLabel>
            {actions.map((a) => (
              <DropdownMenuItem key={a.id} onSelect={() => navigate({ to: a.to })}>
                {a.icon ? <a.icon className="h-4 w-4" /> : null}
                {a.label}
              </DropdownMenuItem>
            ))}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
