import { useEffect, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useQueryClient } from "@tanstack/react-query";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { LogOut, Moon, Sun, User, Palette, Languages, Rows3, Keyboard, Building2, MapPin, Wifi, WifiOff, ShieldCheck, HardDrive, RefreshCw, BadgeCheck, Clock } from "lucide-react";
import { useTheme, useDensity, useLocale } from "@/lib/navigation/user-prefs";
import { useActiveCompany } from "@/lib/active-company";
import { useEnterpriseStatus, toneClasses, type StatusTone } from "@/lib/status/enterprise-status";
import { cn } from "@/lib/utils";

export function UserMenu() {
  const { theme, setTheme } = useTheme();
  const { density, setDensity } = useDensity();
  const { locale, setLocale } = useLocale();
  const { role, company, branches, branchId } = useActiveCompany();
  const status = useEnterpriseStatus();
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setEmail(data.user?.email ?? null));
  }, []);

  async function signOut() {
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { next: undefined }, replace: true });
  }

  const initials = (email ?? "??").slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Account">
          <Avatar className="h-8 w-8">
            <AvatarFallback className="text-xs">{initials}</AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-semibold truncate">{email ?? "Account"}</span>
            <span className="text-xs text-muted-foreground truncate">
              {company?.name ?? "No company"} · {role ?? "member"}
            </span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        <div className="px-2 py-1.5">
          <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Status</div>
          <div className="grid grid-cols-2 gap-1.5">
            <StatusRow icon={Building2} label="Company" value={company?.name ?? "—"} tone={company ? "healthy" : "inactive"} />
            <StatusRow icon={MapPin} label="Branch" value={branches.find((b) => b.id === branchId)?.name ?? "—"} tone={branchId ? "healthy" : "inactive"} />
            <StatusRow
              icon={status.online ? Wifi : WifiOff}
              label={status.online ? "Online" : "Offline"}
              value={status.online ? "Connected" : "Working offline"}
              tone={status.online ? "healthy" : "warning"}
            />
            <StatusRow
              icon={Clock}
              label="Session"
              value={status.session.active ? (status.session.expiresInMinutes != null ? `${status.session.expiresInMinutes}m left` : "Active") : "Signed out"}
              tone={status.session.active ? "healthy" : "critical"}
            />
            <StatusRow
              icon={ShieldCheck}
              label="Device"
              value={status.session.trustedDevice ? "Trusted" : "Untrusted"}
              tone={status.session.trustedDevice ? "healthy" : "warning"}
            />
            <StatusRow
              icon={BadgeCheck}
              label="License"
              value={status.license.status === "none" ? "None" : `${status.license.daysUntilExpiry}d`}
              tone={status.license.tone}
            />
            <StatusRow
              icon={HardDrive}
              label="Backup"
              value={status.backup.lastAt ? "Present" : "Missing"}
              tone={status.backup.tone}
            />
            <StatusRow
              icon={RefreshCw}
              label="Sync"
              value={status.failedSync > 0 ? `${status.failedSync} failed` : status.pendingSync > 0 ? `${status.pendingSync} pending` : "Healthy"}
              tone={status.failedSync > 0 ? "critical" : status.pendingSync > 0 ? "info" : "healthy"}
            />
          </div>
        </div>
        <DropdownMenuSeparator />


        <DropdownMenuItem onSelect={() => setTheme(theme === "dark" ? "light" : "dark")}>
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {theme === "dark" ? "Light mode" : "Dark mode"}
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Rows3 className="h-4 w-4" /> Density
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={density} onValueChange={(v) => setDensity(v as "comfortable" | "compact")}>
              <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Languages className="h-4 w-4" /> Language
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            <DropdownMenuRadioGroup value={locale} onValueChange={(v) => setLocale(v as "en" | "ps" | "fa")}>
              <DropdownMenuRadioItem value="en">English</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="ps">پښتو (Pashto)</DropdownMenuRadioItem>
              <DropdownMenuRadioItem value="fa">دری (Dari)</DropdownMenuRadioItem>
            </DropdownMenuRadioGroup>
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => navigate({ to: "/onboarding" })}>
          <User className="h-4 w-4" /> Company & profile
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => navigate({ to: "/accounting/settings" })}>
          <Palette className="h-4 w-4" /> Settings
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => {
            // Dispatch a synthetic "?" keypress so AppShell's global listener opens the dialog
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "?", bubbles: true }));
          }}
        >
          <Keyboard className="h-4 w-4" /> Keyboard shortcuts
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={signOut}>
          <LogOut className="h-4 w-4" /> Sign out
        </DropdownMenuItem>

      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function StatusRow({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone: StatusTone;
}) {
  const cls = toneClasses(tone);
  return (
    <div className="flex items-center gap-1.5 rounded-md border bg-muted/30 px-2 py-1.5 min-w-0">
      <span className={cn("h-1.5 w-1.5 rounded-full shrink-0", cls.dot)} aria-hidden />
      <Icon className="h-3 w-3 text-muted-foreground shrink-0" />
      <div className="flex min-w-0 flex-col">
        <span className="text-[9px] uppercase tracking-wide text-muted-foreground leading-none">{label}</span>
        <span className={cn("text-[11px] font-medium truncate leading-tight", cls.text)}>{value}</span>
      </div>
    </div>
  );
}

