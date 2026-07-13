import { useMemo, useState, type ReactNode, type Key } from "react";
import { cn } from "@/lib/utils";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { DataToolbar } from "@/components/data-toolbar";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from "lucide-react";
import type { ExportColumn } from "@/lib/export";

/**
 * Enterprise Data Table (v1.9.3 — UI Polish)
 *
 * Additive standardized wrapper around the existing Table / DataToolbar / EmptyState
 * primitives. Provides sticky header, sortable columns, global search, pagination,
 * row selection, bulk actions, and CSV/Excel/PDF export via the certified export
 * pipeline. Purely presentational — never touches business logic or data mutation.
 */

export interface EnterpriseColumn<T> {
  key: string;
  header: ReactNode;
  /** Cell renderer. Return any React node. */
  cell: (row: T) => ReactNode;
  /** Value used for sorting + global search + exports. Defaults to cell output. */
  value?: (row: T) => string | number | Date | null | undefined;
  align?: "left" | "right" | "center";
  className?: string;
  headerClassName?: string;
  sortable?: boolean;
  /** Sticky first column (only honoured when set on the first column). */
  sticky?: boolean;
  /** Hide the column from view. */
  hidden?: boolean;
}

export interface EnterpriseDataTableProps<T> {
  columns: EnterpriseColumn<T>[];
  rows: T[];
  getRowId: (row: T) => Key;
  exportName: string;
  loading?: boolean;
  pageSize?: number;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyIcon?: ReactNode;
  emptyAction?: ReactNode;
  selectable?: boolean;
  bulkActions?: (selected: T[]) => ReactNode;
  filters?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

type SortDir = "asc" | "desc";

export function EnterpriseDataTable<T>({
  columns,
  rows,
  getRowId,
  exportName,
  loading,
  pageSize = 25,
  emptyTitle = "No records yet",
  emptyDescription = "Records will appear here once data is available.",
  emptyIcon,
  emptyAction,
  selectable,
  bulkActions,
  filters,
  actions,
  className,
}: EnterpriseDataTableProps<T>) {
  const visibleColumns = useMemo(() => columns.filter((c) => !c.hidden), [columns]);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<{ key: string; dir: SortDir } | null>(null);
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<Set<Key>>(new Set());

  const valueOf = (col: EnterpriseColumn<T>, row: T): unknown => {
    if (col.value) return col.value(row);
    const cell = col.cell(row);
    return typeof cell === "string" || typeof cell === "number" ? cell : "";
  };

  const filtered = useMemo(() => {
    if (!search.trim()) return rows;
    const q = search.toLowerCase();
    return rows.filter((row) =>
      visibleColumns.some((c) => String(valueOf(c, row) ?? "").toLowerCase().includes(q)),
    );
  }, [rows, search, visibleColumns]);

  const sorted = useMemo(() => {
    if (!sort) return filtered;
    const col = visibleColumns.find((c) => c.key === sort.key);
    if (!col) return filtered;
    const dir = sort.dir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = valueOf(col, a);
      const bv = valueOf(col, b);
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv), undefined, { numeric: true }) * dir;
    });
  }, [filtered, sort, visibleColumns]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const currentPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const toggleSort = (col: EnterpriseColumn<T>) => {
    if (!col.sortable) return;
    setSort((prev) => {
      if (!prev || prev.key !== col.key) return { key: col.key, dir: "asc" };
      if (prev.dir === "asc") return { key: col.key, dir: "desc" };
      return null;
    });
  };

  const allOnPageSelected = pageRows.length > 0 && pageRows.every((r) => selected.has(getRowId(r)));
  const toggleAll = () => {
    const next = new Set(selected);
    if (allOnPageSelected) pageRows.forEach((r) => next.delete(getRowId(r)));
    else pageRows.forEach((r) => next.add(getRowId(r)));
    setSelected(next);
  };
  const toggleOne = (row: T) => {
    const id = getRowId(row);
    const next = new Set(selected);
    next.has(id) ? next.delete(id) : next.add(id);
    setSelected(next);
  };
  const selectedRows = useMemo(() => rows.filter((r) => selected.has(getRowId(r))), [rows, selected, getRowId]);

  const exportColumns: ExportColumn<T>[] = useMemo(
    () =>
      visibleColumns.map((c) => ({
        header: typeof c.header === "string" ? c.header : c.key,
        accessor: (row: T) => {
          const v = valueOf(c, row);
          return v == null ? "" : String(v);
        },
      })),
    [visibleColumns],
  );

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      <DataToolbar
        search={search}
        onSearch={(v) => {
          setSearch(v);
          setPage(1);
        }}
        exportName={exportName}
        columns={exportColumns}
        rows={sorted}
        filters={filters}
        actions={
          <>
            {selectable && selectedRows.length > 0 && bulkActions ? (
              <div className="flex items-center gap-2 rounded-md border bg-muted/40 px-2 py-1 text-xs">
                <span className="font-medium">{selectedRows.length} selected</span>
                {bulkActions(selectedRows)}
              </div>
            ) : null}
            {actions}
          </>
        }
      />

      <div className="relative overflow-auto rounded-lg border bg-card">
        <Table>
          <TableHeader className="sticky top-0 z-10 bg-muted/60 backdrop-blur">
            <TableRow>
              {selectable ? (
                <TableHead className="w-10">
                  <Checkbox
                    checked={allOnPageSelected}
                    onCheckedChange={toggleAll}
                    aria-label="Select all rows on this page"
                  />
                </TableHead>
              ) : null}
              {visibleColumns.map((col, idx) => {
                const isSorted = sort?.key === col.key;
                return (
                  <TableHead
                    key={col.key}
                    className={cn(
                      col.headerClassName,
                      col.align === "right" && "text-right",
                      col.align === "center" && "text-center",
                      col.sticky && idx === 0 && "sticky left-0 z-20 bg-muted/60 backdrop-blur",
                      col.sortable && "cursor-pointer select-none",
                    )}
                    onClick={() => toggleSort(col)}
                    aria-sort={isSorted ? (sort!.dir === "asc" ? "ascending" : "descending") : undefined}
                  >
                    <span className="inline-flex items-center gap-1">
                      {col.header}
                      {col.sortable ? (
                        isSorted ? (
                          sort!.dir === "asc" ? (
                            <ArrowUp className="h-3 w-3" />
                          ) : (
                            <ArrowDown className="h-3 w-3" />
                          )
                        ) : (
                          <ArrowUpDown className="h-3 w-3 opacity-40" />
                        )
                      ) : null}
                    </span>
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <TableRow key={`skeleton-${i}`}>
                  {selectable ? <TableCell><Skeleton className="h-4 w-4" /></TableCell> : null}
                  {visibleColumns.map((c) => (
                    <TableCell key={c.key}><Skeleton className="h-4 w-full" /></TableCell>
                  ))}
                </TableRow>
              ))
            ) : pageRows.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={visibleColumns.length + (selectable ? 1 : 0)}
                  className="py-10"
                >
                  <EmptyState
                    icon={emptyIcon}
                    title={emptyTitle}
                    description={emptyDescription}
                    action={emptyAction}
                  />
                </TableCell>
              </TableRow>
            ) : (
              pageRows.map((row) => {
                const id = getRowId(row);
                return (
                  <TableRow key={id} data-state={selected.has(id) ? "selected" : undefined}>
                    {selectable ? (
                      <TableCell>
                        <Checkbox
                          checked={selected.has(id)}
                          onCheckedChange={() => toggleOne(row)}
                          aria-label="Select row"
                        />
                      </TableCell>
                    ) : null}
                    {visibleColumns.map((col, idx) => (
                      <TableCell
                        key={col.key}
                        className={cn(
                          col.className,
                          col.align === "right" && "text-right tabular-nums",
                          col.align === "center" && "text-center",
                          col.sticky && idx === 0 && "sticky left-0 z-10 bg-card",
                        )}
                      >
                        {col.cell(row)}
                      </TableCell>
                    ))}
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {sorted.length > pageSize ? (
        <nav
          className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground"
          aria-label="Pagination"
        >
          <span>
            Showing {(currentPage - 1) * pageSize + 1}–
            {Math.min(currentPage * pageSize, sorted.length)} of {sorted.length}
          </span>
          <div className="flex items-center gap-1">
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <span className="px-2 tabular-nums">
              {currentPage} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage === totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </nav>
      ) : null}
    </div>
  );
}
