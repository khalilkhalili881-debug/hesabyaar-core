import { exportReport, type ExportPayload } from "@/lib/branding/export";
import { neutralizeCsvCell } from "@/lib/security/writable-columns";

export type ExportColumn<T> = { header: string; accessor: (row: T) => string | number | null | undefined };

function brandedPayload<T>(title: string, columns: ExportColumn<T>[], rows: T[]): Omit<ExportPayload, "kind"> {
  return { title, columns: columns.map((c, i) => ({ header: c.header, key: String(i) })),
    rows: rows.map((row) => Object.fromEntries(columns.map((c, i) => [String(i), c.accessor(row) ?? ""]))) };
}

export function exportToExcel<T>(filename: string, columns: ExportColumn<T>[], rows: T[]) {
  return exportReport({ ...brandedPayload(filename, columns, rows), kind: "xlsx" });
}

export function exportToCsv<T>(filename: string, columns: ExportColumn<T>[], rows: T[]) {
  const esc = (v: unknown) => {
    const s = neutralizeCsvCell(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const header = columns.map((c) => esc(c.header)).join(",");
  const body = rows.map((r) => columns.map((c) => esc(c.accessor(r))).join(",")).join("\n");
  const blob = new Blob([`${header}\n${body}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url; a.download = `${filename}.csv`; a.click();
  URL.revokeObjectURL(url);
}



export function exportToPdf<T>(title: string, columns: ExportColumn<T>[], rows: T[]) {
  return exportReport({ ...brandedPayload(title, columns, rows), kind: "pdf" });
}

export function printTable<T>(title: string, columns: ExportColumn<T>[], rows: T[]) {
  return exportReport({ ...brandedPayload(title, columns, rows), kind: "print" });
}
