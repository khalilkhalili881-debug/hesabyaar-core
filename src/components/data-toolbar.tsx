import { useState, useMemo, type ReactNode } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, FileSpreadsheet, FileText, Printer } from "lucide-react";
import { exportToExcel, exportToPdf, printTable, type ExportColumn } from "@/lib/export";

export function DataToolbar<T>({
  search,
  onSearch,
  exportName,
  columns,
  rows,
  filters,
  actions,
}: {
  search: string;
  onSearch: (v: string) => void;
  exportName: string;
  columns: ExportColumn<T>[];
  rows: T[];
  filters?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-center gap-2 pb-3">
      <div className="relative flex-1 min-w-[180px]">
        <Search className="pointer-events-none absolute left-2 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={search}
          onChange={(e) => onSearch(e.target.value)}
          placeholder="Search..."
          className="pl-8"
        />
      </div>
      {filters}
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={() => exportToExcel(exportName, columns, rows)}>
          <FileSpreadsheet className="h-4 w-4" /> Excel
        </Button>
        <Button variant="outline" size="sm" onClick={() => exportToPdf(exportName, columns, rows)}>
          <FileText className="h-4 w-4" /> PDF
        </Button>
        <Button variant="outline" size="sm" onClick={() => printTable(exportName, columns, rows)}>
          <Printer className="h-4 w-4" /> Print
        </Button>
      </div>
      {actions}
    </div>
  );
}

export function usePagination<T>(rows: T[], pageSize = 25) {
  const [page, setPage] = useState(0);
  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));
  const current = useMemo(
    () => rows.slice(page * pageSize, (page + 1) * pageSize),
    [rows, page, pageSize],
  );
  return {
    page,
    totalPages,
    setPage,
    current,
    Controls: () => (
      <div className="flex items-center justify-between border-t pt-3 text-sm">
        <div className="text-muted-foreground">
          Page {page + 1} of {totalPages} · {rows.length} rows
        </div>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>
            Prev
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= totalPages - 1}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    ),
  };
}
