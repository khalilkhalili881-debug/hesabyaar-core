import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from "@/components/ui/table";
import { useState } from "react";
import { DataToolbar, usePagination } from "@/components/data-toolbar";

export const Route = createFileRoute("/_authenticated/master-data/countries")({
  head: () => pageHead("Master Data \u00b7 Countries | eKhata", "Master Data \u00b7 Countries in eKhata: manage your business finances and daily operations."),

  component: CountriesPage,
});

type Country = {
  id: string; iso2: string; iso3: string | null; name: string;
  phone_code: string | null; currency_code: string | null; region: string | null;
};

function CountriesPage() {
  const [search, setSearch] = useState("");
  const { data: rows = [] } = useQuery({
    queryKey: ["countries"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("countries")
        .select("id, iso2, iso3, name, phone_code, currency_code, region")
        .order("name");
      if (error) throw error;
      return data as Country[];
    },
  });
  const filtered = search
    ? rows.filter((r) =>
        [r.name, r.iso2, r.iso3, r.phone_code, r.currency_code, r.region]
          .some((v) => String(v ?? "").toLowerCase().includes(search.toLowerCase())))
    : rows;
  const pager = usePagination(filtered, 25);
  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Countries</h1>
        <p className="text-sm text-muted-foreground">Global ISO country list (read-only).</p>
      </div>
      <Card>
        <CardHeader><CardTitle className="text-base">Countries</CardTitle></CardHeader>
        <CardContent>
          <DataToolbar
            search={search} onSearch={setSearch} exportName="Countries"
            columns={[
              { header: "ISO2", accessor: (r: Country) => r.iso2 },
              { header: "ISO3", accessor: (r: Country) => r.iso3 ?? "" },
              { header: "Name", accessor: (r: Country) => r.name },
              { header: "Phone", accessor: (r: Country) => r.phone_code ?? "" },
              { header: "Currency", accessor: (r: Country) => r.currency_code ?? "" },
              { header: "Region", accessor: (r: Country) => r.region ?? "" },
            ]}
            rows={filtered}
          />
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ISO2</TableHead><TableHead>ISO3</TableHead>
                <TableHead>Name</TableHead><TableHead>Phone</TableHead>
                <TableHead>Currency</TableHead><TableHead>Region</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {pager.current.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-mono">{c.iso2}</TableCell>
                  <TableCell className="font-mono">{c.iso3}</TableCell>
                  <TableCell>{c.name}</TableCell>
                  <TableCell>{c.phone_code}</TableCell>
                  <TableCell>{c.currency_code}</TableCell>
                  <TableCell>{c.region}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <pager.Controls />
        </CardContent>
      </Card>
    </div>
  );
}
