import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { AppShell } from "@/components/app-shell/AppShell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Info, ListChecks, Package, Search, ShieldCheck } from "lucide-react";
import {
  APPLICATION,
  BUILD_INFO,
  CURRENT_RELEASE,
  RELEASE_HISTORY,
  VERSION,
  auditRegistry,
} from "@/lib/release";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/administration/about")({
  head: () => pageHead("Administration \u00b7 About | eKhata", "Administration \u00b7 About in eKhata: manage your business finances and daily operations."),

  component: AboutPage,
});

function AboutPage() {
  const audit = useMemo(() => auditRegistry(), []);
  const [q, setQ] = useState("");
  const history = useMemo(() => {
    const s = q.trim().toLowerCase();
    const sorted = RELEASE_HISTORY.slice().reverse();
    if (!s) return sorted;
    return sorted.filter(
      (r) =>
        r.version.includes(s) ||
        r.name.toLowerCase().includes(s) ||
        r.releaseId.toLowerCase().includes(s),
    );
  }, [q]);

  return (
    <AppShell>
      <div className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Info className="h-5 w-5" /> About {APPLICATION.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <Field k="Application" v={VERSION.application} />
              <Field k="Edition" v={VERSION.edition} />
              <Field k="Current Version" v={VERSION.displayVersion} highlight />
              <Field k="Release Name" v={VERSION.releaseName} />
              <Field k="Release ID" v={VERSION.releaseId} />
              <Field k="Release Type" v={VERSION.type} />
              <Field k="Build Number" v={String(VERSION.buildNumber)} />
              <Field k="Build Date" v={VERSION.buildDate} />
              <Field k="Release Channel" v={VERSION.channel} />
              <Field k="QA Status" v={VERSION.qa} />
              <Field k="Certification Status" v={VERSION.certification} />
              <Field k="Build ID" v={BUILD_INFO.buildId} />
              <Field k="Environment" v={BUILD_INFO.environment} />
              <Field k="Git Commit" v={BUILD_INFO.gitCommit} />
            </div>
            <Separator />
            <p className="text-xs text-muted-foreground">{APPLICATION.copyright}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
            <CardTitle className="flex items-center gap-2 text-base">
              <ShieldCheck className="h-4 w-4" /> Registry integrity
            </CardTitle>
            <Badge className={audit.length === 0 ? "bg-emerald-500/15 text-emerald-700" : "bg-destructive/15 text-destructive"}>
              {audit.length === 0 ? "Passed" : `${audit.length} issue${audit.length > 1 ? "s" : ""}`}
            </Badge>
          </CardHeader>
          <CardContent>
            {audit.length === 0 ? (
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>✔ No duplicate versions</li>
                <li>✔ No conflicting release names</li>
                <li>✔ No duplicate release IDs</li>
                <li>✔ All versions follow Major.Minor.Patch</li>
                <li>✔ UI reads from the central registry</li>
              </ul>
            ) : (
              <ul className="text-sm text-destructive space-y-1">
                {audit.map((e, i) => <li key={i}>• {e}</li>)}
              </ul>
            )}
          </CardContent>
        </Card>

        <Tabs defaultValue="history">
          <TabsList>
            <TabsTrigger value="history">Release history ({RELEASE_HISTORY.length})</TabsTrigger>
            <TabsTrigger value="current">Current release</TabsTrigger>
          </TabsList>

          <TabsContent value="history">
            <Card>
              <CardHeader className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
                <CardTitle className="flex items-center gap-2 text-base">
                  <ListChecks className="h-4 w-4" /> Enterprise Release History
                </CardTitle>
                <div className="relative">
                  <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="Search version, name, id…"
                    className="pl-8 md:w-72"
                  />
                </div>
              </CardHeader>
              <CardContent>
                <div className="divide-y">
                  {history.map((r) => (
                    <div key={r.version} className="py-3 flex flex-col gap-1 md:flex-row md:items-center md:gap-3">
                      <div className="flex items-center gap-2 md:w-56">
                        <Badge variant="outline" className="font-mono text-[11px]">v{r.version}</Badge>
                        <span className="text-xs text-muted-foreground">{r.buildDate}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium truncate">{r.name}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.releaseId} • build {r.buildNumber} • {r.type}
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-1">
                        <Badge variant="secondary" className="text-[10px]">{r.channel}</Badge>
                        <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-400 text-[10px]">{r.qa}</Badge>
                        <Badge className="bg-blue-500/15 text-blue-700 dark:text-blue-400 text-[10px]">{r.certification}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="current">
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Package className="h-4 w-4" /> {CURRENT_RELEASE.name}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-sm">
                <p className="text-muted-foreground">
                  Shipped {CURRENT_RELEASE.buildDate} as {CURRENT_RELEASE.releaseId}, build {CURRENT_RELEASE.buildNumber}.
                </p>
                <div>
                  <div className="font-medium mb-1">Features</div>
                  <ul className="list-disc pl-5 space-y-0.5">
                    {CURRENT_RELEASE.features.map((f) => <li key={f}>{f}</li>)}
                  </ul>
                </div>
                <Link to="/administration" className="text-primary underline text-xs">
                  Back to Administration
                </Link>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </AppShell>
  );
}

function Field({ k, v, highlight }: { k: string; v: string; highlight?: boolean }) {
  return (
    <div className="flex flex-col">
      <span className="text-xs text-muted-foreground">{k}</span>
      <span className={cn("text-sm font-medium", highlight && "text-primary")}>{v}</span>
    </div>
  );
}
