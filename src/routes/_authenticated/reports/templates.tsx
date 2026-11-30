import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useActiveCompany } from "@/lib/active-company";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Bookmark, Trash2 } from "lucide-react";

export const Route = createFileRoute("/_authenticated/reports/templates")({
  head: () => pageHead("Reports \u00b7 Templates | eKhata", "Reports \u00b7 Templates in eKhata: manage your business finances and daily operations."),
 component: TemplatesPage });

function TemplatesPage() {
  const { companyId } = useActiveCompany();
  const qc = useQueryClient();

  const templates = useQuery({
    queryKey: ["report-templates", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("report_templates").select("*")
        .eq("company_id", companyId!).order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });

  const favorites = useQuery({
    queryKey: ["report-favorites", companyId],
    enabled: !!companyId,
    queryFn: async () => {
      const { data, error } = await supabase.from("report_favorites").select("*")
        .eq("company_id", companyId!).order("sort_order");
      if (error) throw error;
      return data ?? [];
    },
  });

  const deleteTpl = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("report_templates").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Template removed");
      qc.invalidateQueries({ queryKey: ["report-templates"] });
    },
  });

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Saved Reports</h1>
        <p className="text-sm text-muted-foreground">Your saved report templates and favorites</p>
      </div>

      <div className="rounded-lg border bg-background">
        <div className="border-b px-4 py-3 text-sm font-medium">Favorites</div>
        <Table>
          <TableHeader><TableRow><TableHead>Label</TableHead><TableHead>Report</TableHead><TableHead>Template</TableHead></TableRow></TableHeader>
          <TableBody>
            {(favorites.data ?? []).length === 0 ? (
              <TableRow><TableCell colSpan={3} className="py-6 text-center text-sm text-muted-foreground">
                <Bookmark className="mx-auto mb-2 h-6 w-6 opacity-40" />
                No favorites yet — save reports from any report page.
              </TableCell></TableRow>
            ) : (favorites.data ?? []).map((f) => (
              <TableRow key={f.id}>
                <TableCell>{f.label ?? "—"}</TableCell>
                <TableCell><Badge variant="outline">{f.report_key}</Badge></TableCell>
                <TableCell className="font-mono text-xs">{f.template_id ?? "default"}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <div className="rounded-lg border bg-background">
        <div className="border-b px-4 py-3 text-sm font-medium">Templates</div>
        <Table>
          <TableHeader><TableRow>
            <TableHead>Name</TableHead><TableHead>Report</TableHead>
            <TableHead>Shared</TableHead><TableHead>Updated</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow></TableHeader>
          <TableBody>
            {(templates.data ?? []).length === 0 ? (
              <TableRow><TableCell colSpan={5} className="py-6 text-center text-sm text-muted-foreground">
                No templates yet.
              </TableCell></TableRow>
            ) : (templates.data ?? []).map((t) => (
              <TableRow key={t.id}>
                <TableCell className="font-medium">{t.name}</TableCell>
                <TableCell><Badge variant="outline">{t.report_key}</Badge></TableCell>
                <TableCell>{t.is_shared ? <Badge>Shared</Badge> : <Badge variant="outline">Private</Badge>}</TableCell>
                <TableCell className="text-xs text-muted-foreground">{new Date(t.updated_at as string).toLocaleString()}</TableCell>
                <TableCell className="text-right">
                  <Button size="sm" variant="ghost" onClick={() => deleteTpl.mutate(t.id)}><Trash2 className="h-4 w-4" /></Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
