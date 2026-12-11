/**
 * Shared heading and export buttons for report pages that render their own
 * tables, so every report shows the same title block and the same
 * Excel / CSV / PDF / Print order. Exports go through the branded pipeline,
 * which adds the active company's name and logo.
 */
import type { ReactNode } from "react";
import { Download, FileDown, FileText, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportToCsv, exportToExcel, exportToPdf, printTable, type ExportColumn } from "@/lib/export";

export interface ReportExportProps<T> {
  /** File name without extension. */
  name: string;
  /** Title printed on the PDF / print view. */
  title: string;
  columns: ExportColumn<T>[];
  rows: T[];
  disabled?: boolean;
}

export function ReportExportButtons<T>({ name, title, columns, rows, disabled }: ReportExportProps<T>) {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => exportToExcel(name, columns, rows)}><Download className="h-4 w-4" /> Excel</Button>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => exportToCsv(name, columns, rows)}><FileText className="h-4 w-4" /> CSV</Button>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => exportToPdf(title, columns, rows)}><FileDown className="h-4 w-4" /> PDF</Button>
      <Button variant="outline" size="sm" disabled={disabled} onClick={() => printTable(title, columns, rows)}><Printer className="h-4 w-4" /> Print</Button>
    </div>
  );
}

export function ReportHeader<T>({ title, subtitle, exports, actions }: {
  title: string;
  subtitle?: ReactNode;
  exports?: ReportExportProps<T>;
  actions?: ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="min-w-0">
        <h1 className="text-2xl font-semibold">{title}</h1>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </div>
      {(actions || exports) && (
        <div className="flex flex-wrap items-end gap-2">
          {actions}
          {exports && <ReportExportButtons {...exports} />}
        </div>
      )}
    </div>
  );
}
