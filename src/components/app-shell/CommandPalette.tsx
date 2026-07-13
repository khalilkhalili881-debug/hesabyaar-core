import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from "@/components/ui/command";
import { Search } from "lucide-react";
import { getModules, isModuleVisible, getAllQuickActions } from "@/lib/navigation/registry";
import { useRecent } from "@/lib/navigation/user-prefs";
import { useActiveCompany } from "@/lib/active-company";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function CommandPalette({ open, onOpenChange }: Props) {
  const navigate = useNavigate();
  const { role, companyId } = useActiveCompany();
  const { recent } = useRecent();
  const [query, setQuery] = useState("");

  const modules = useMemo(() => getModules().filter((m) => isModuleVisible(m, role)), [role]);
  const quickActions = useMemo(() => getAllQuickActions(role), [role]);

  const trimmed = query.trim();
  const enableEntitySearch = open && trimmed.length >= 2 && !!companyId;

  const { data: partners = [] } = useQuery({
    enabled: enableEntitySearch,
    queryKey: ["cmd-partners", companyId, trimmed],
    queryFn: async () => {
      const { data } = await supabase
        .from("business_partners")
        .select("id, display_name, partner_type")
        .eq("company_id", companyId!)
        .ilike("display_name", `%${trimmed}%`)
        .limit(6);
      return data ?? [];
    },
  });

  const { data: products = [] } = useQuery({
    enabled: enableEntitySearch,
    queryKey: ["cmd-products", companyId, trimmed],
    queryFn: async () => {
      const { data } = await supabase
        .from("products")
        .select("id, name, sku")
        .eq("company_id", companyId!)
        .or(`name.ilike.%${trimmed}%,sku.ilike.%${trimmed}%`)
        .limit(6);
      return data ?? [];
    },
  });

  const { data: invoices = [] } = useQuery({
    enabled: enableEntitySearch,
    queryKey: ["cmd-invoices", companyId, trimmed],
    queryFn: async () => {
      const { data } = await supabase
        .from("sales_invoices")
        .select("id, doc_no")
        .eq("company_id", companyId!)
        .ilike("doc_no", `%${trimmed}%`)
        .limit(6);
      return data ?? [];
    },
  });

  useEffect(() => {
    if (!open) setQuery("");
  }, [open]);

  function go(path: string) {
    onOpenChange(false);
    navigate({ to: path });
  }

  return (
    <CommandDialog open={open} onOpenChange={onOpenChange}>
      <CommandInput
        value={query}
        onValueChange={setQuery}
        placeholder="Search modules, customers, products, invoices, reports…"
      />
      <CommandList>
        <CommandEmpty>No results.</CommandEmpty>

        {!trimmed && recent.length > 0 && (
          <CommandGroup heading="Recent">
            {recent.slice(0, 6).map((r) => (
              <CommandItem key={r.path} value={`recent ${r.label} ${r.path}`} onSelect={() => go(r.path)}>
                <Search className="h-4 w-4" />
                {r.label}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading="Quick Actions">
          {quickActions.map((qa) => (
            <CommandItem key={qa.id} value={`action ${qa.label} ${(qa.keywords ?? []).join(" ")}`} onSelect={() => go(qa.to)}>
              {qa.icon ? <qa.icon className="h-4 w-4" /> : null}
              {qa.label}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Modules & Reports">
          {modules.map((m) => (
            <CommandItem
              key={m.id}
              value={`module ${m.label} ${(m.keywords ?? []).join(" ")} ${m.to}`}
              onSelect={() => go(m.to)}
            >
              <m.icon className="h-4 w-4" />
              {m.label}
            </CommandItem>
          ))}
        </CommandGroup>

        {enableEntitySearch && partners.length > 0 && (
          <CommandGroup heading="Business Partners">
            {partners.map((p) => (
              <CommandItem key={p.id} value={`partner ${p.display_name}`} onSelect={() => go(`/partners/${p.id}`)}>
                {p.display_name}
                <span className="ml-auto text-xs text-muted-foreground">{p.partner_type}</span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {enableEntitySearch && products.length > 0 && (
          <CommandGroup heading="Products">
            {products.map((p) => (
              <CommandItem key={p.id} value={`product ${p.name} ${p.sku ?? ""}`} onSelect={() => go(`/products/${p.id}`)}>
                {p.name}
                {p.sku ? <span className="ml-auto text-xs text-muted-foreground">{p.sku}</span> : null}
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        {enableEntitySearch && invoices.length > 0 && (
          <CommandGroup heading="Sales Invoices">
            {invoices.map((i) => (
              <CommandItem key={i.id} value={`invoice ${i.doc_no}`} onSelect={() => go(`/trade/sales-invoices/${i.id}`)}>
                {i.doc_no}
              </CommandItem>
            ))}
          </CommandGroup>
        )}
      </CommandList>
    </CommandDialog>
  );
}
