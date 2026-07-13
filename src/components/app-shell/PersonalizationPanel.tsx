import { useMemo } from "react";
import { Link } from "@tanstack/react-router";
import { Star, Clock, Flame, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { getModules, isModuleVisible } from "@/lib/navigation/registry";
import { useActiveCompany } from "@/lib/active-company";
import { useFavorites, useMostUsed, useRecent } from "@/lib/navigation/user-prefs";

/**
 * PersonalizationPanel — additive dashboard widget.
 * Surfaces Favorites, Recent modules and Most-Used modules from user_prefs.
 * Read-only for certified business data; no server writes.
 */
export function PersonalizationPanel() {
  const { role } = useActiveCompany();
  const { favorites, toggle } = useFavorites();
  const { recent, clear: clearRecent } = useRecent();
  const { mostUsed, clear: clearUsage } = useMostUsed(6);

  const visible = useMemo(
    () => getModules().filter((m) => isModuleVisible(m, role)),
    [role],
  );
  const favModules = useMemo(
    () => favorites.map((p) => visible.find((m) => m.to === p)).filter(Boolean) as typeof visible,
    [favorites, visible],
  );

  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Card>
        <CardHeader className="flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-1.5 text-sm">
            <Star className="h-4 w-4 text-primary" /> Favorites
          </CardTitle>
          <span className="text-[10px] text-muted-foreground">{favModules.length}</span>
        </CardHeader>
        <CardContent className="space-y-1">
          {favModules.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Click the star next to any sidebar module to pin it here.
            </p>
          ) : (
            favModules.map((m) => (
              <div key={m.id} className="group flex items-center gap-2">
                <Link
                  to={m.to}
                  className="flex flex-1 items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/90 hover:bg-accent hover:text-accent-foreground"
                >
                  <m.icon className="h-4 w-4 shrink-0" />
                  <span className="truncate">{m.label}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-6 w-6 opacity-0 group-hover:opacity-100"
                  aria-label={`Unpin ${m.label}`}
                  onClick={() => toggle(m.to)}
                >
                  <X className="h-3 w-3" />
                </Button>
              </div>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-1.5 text-sm">
            <Clock className="h-4 w-4 text-primary" /> Recent
          </CardTitle>
          {recent.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-[10px] text-muted-foreground"
              onClick={clearRecent}
            >
              Clear
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-1">
          {recent.length === 0 ? (
            <p className="text-xs text-muted-foreground">Pages you visit will appear here.</p>
          ) : (
            recent.slice(0, 10).map((r) => (
              <Link
                key={r.path}
                to={r.path}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/90 hover:bg-accent hover:text-accent-foreground"
              >
                <Clock className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{r.label}</span>
              </Link>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-center justify-between pb-2">
          <CardTitle className="flex items-center gap-1.5 text-sm">
            <Flame className="h-4 w-4 text-primary" /> Most Used
          </CardTitle>
          {mostUsed.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              className="h-6 text-[10px] text-muted-foreground"
              onClick={clearUsage}
            >
              Reset
            </Button>
          )}
        </CardHeader>
        <CardContent className="space-y-1">
          {mostUsed.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              Frequency ranking builds as you use the app.
            </p>
          ) : (
            mostUsed.map((m) => (
              <Link
                key={m.path}
                to={m.path}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm text-foreground/90 hover:bg-accent hover:text-accent-foreground"
              >
                <Flame className="h-4 w-4 shrink-0 text-muted-foreground" />
                <span className="truncate">{m.label}</span>
                <span className="ml-auto text-[10px] text-muted-foreground">{m.count}×</span>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
