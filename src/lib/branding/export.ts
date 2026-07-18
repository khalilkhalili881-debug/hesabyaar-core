/**
 * Shared Export Pipeline (v2.0.5)
 *
 * ONE entry point that every report uses: `exportReport({ kind, ... })`.
 * Formats: PDF (jsPDF + autoTable), XLSX (SheetJS), CSV (native).
 * All formats inherit the current BrandingConfig automatically.
 */
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  Document, Packer, Paragraph, Table as DocxTable, TableRow as DocxRow,
  TableCell as DocxCell, TextRun, HeadingLevel, AlignmentType, WidthType,
  ShadingType, BorderStyle,
} from "docx";
import { loadBranding, type BrandingConfig, type ExportKind } from "./index";

export interface ExportColumn {
  header: string;
  key: string;
  align?: "left" | "right" | "center";
  width?: number; // XLSX column width
  /** Optional cell formatter (returns string). */
  format?: (value: unknown, row: Record<string, unknown>) => string;
}

export interface ExportPayload {
  kind: ExportKind;
  title: string;
  subtitle?: string;
  filename?: string;      // without extension
  meta?: Array<{ label: string; value: string }>;
  columns: ExportColumn[];
  rows: Array<Record<string, unknown>>;
  totals?: Record<string, number | string>;
  /** Optional override; defaults to loadBranding(). */
  branding?: BrandingConfig;
}

function slugify(s: string): string {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 60) || "report";
}

function toRowValues(row: Record<string, unknown>, columns: ExportColumn[]): string[] {
  return columns.map((c) => {
    const raw = row[c.key];
    if (c.format) return c.format(raw, row);
    if (raw == null) return "";
    if (typeof raw === "number") return raw.toLocaleString();
    return String(raw);
  });
}

export async function exportReport(payload: ExportPayload): Promise<void> {
  const brand = payload.branding ?? loadBranding();
  const filename = `${slugify(payload.filename ?? payload.title)}-${new Date().toISOString().slice(0, 10)}`;

  switch (payload.kind) {
    case "pdf":   return exportPdf(payload, brand, filename);
    case "xlsx":  return exportXlsx(payload, brand, filename);
    case "csv":   return exportCsv(payload, filename);
    case "docx":  return exportDocx(payload, brand, filename);
    case "print": return exportPrint(payload, brand);
  }
}

// -------- PDF --------
async function exportPdf(p: ExportPayload, brand: BrandingConfig, filename: string): Promise<void> {
  const orientation = brand.orientation === "landscape" ? "landscape" : "portrait";
  const format = brand.paperSize === "Letter" ? "letter" : brand.paperSize === "A5" ? "a5" : "a4";
  const doc = new jsPDF({ orientation, unit: "pt", format });
  const pageW = doc.internal.pageSize.getWidth();
  const pageH = doc.internal.pageSize.getHeight();
  const margin = 40;

  // --- Header band ---
  doc.setFillColor(brand.primaryColor);
  doc.rect(0, 0, pageW, 6, "F");

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(brand.primaryColor);
  doc.text(brand.companyName, margin, margin + 6);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  const contactLine = [brand.address, brand.phone, brand.email].filter(Boolean).join(" · ");
  if (contactLine) doc.text(contactLine, margin, margin + 22);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(brand.primaryColor);
  doc.text(p.title, pageW - margin, margin + 6, { align: "right" });
  if (p.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(90);
    doc.text(p.subtitle, pageW - margin, margin + 22, { align: "right" });
  }

  // --- Watermark ---
  if (brand.showWatermark) {
    // GState alpha isn't in the base jsPDF typings — cast to any locally.
    const gs = (doc as unknown as { GState: new (o: { opacity: number }) => unknown }).GState;
    const setGState = (doc as unknown as { setGState?: (g: unknown) => void }).setGState;
    if (gs && setGState) setGState.call(doc, new gs({ opacity: 0.06 }));
    doc.setFont("helvetica", "bold");
    doc.setFontSize(90);
    doc.setTextColor(brand.primaryColor);
    doc.text(brand.watermarkText, pageW / 2, pageH / 2, { align: "center", angle: 30 });
    if (setGState && gs) setGState.call(doc, new gs({ opacity: 1 }));
  }

  // --- Meta strip ---
  let cursorY = margin + 44;
  if (p.meta && p.meta.length) {
    doc.setDrawColor(brand.primaryColor);
    doc.setFillColor(245, 245, 245);
    doc.roundedRect(margin, cursorY, pageW - margin * 2, 30, 4, 4, "FD");
    doc.setFontSize(8);
    doc.setTextColor(60);
    const colW = (pageW - margin * 2) / p.meta.length;
    p.meta.forEach((m, i) => {
      const x = margin + colW * i + 8;
      doc.setFont("helvetica", "normal");
      doc.text(m.label, x, cursorY + 12);
      doc.setFont("helvetica", "bold");
      doc.text(m.value, x, cursorY + 24);
    });
    cursorY += 42;
  }

  // --- Table ---
  autoTable(doc, {
    startY: cursorY,
    margin: { left: margin, right: margin },
    head: [p.columns.map((c) => c.header)],
    body: p.rows.map((r) => toRowValues(r, p.columns)),
    foot: p.totals ? [p.columns.map((c) =>
      p.totals && p.totals[c.key] != null ? String(p.totals[c.key]) : "",
    )] : undefined,
    styles: { font: "helvetica", fontSize: 9, cellPadding: 6 },
    headStyles: { fillColor: brand.primaryColor, textColor: 255, fontStyle: "bold" },
    footStyles: { fillColor: brand.accentColor, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: Object.fromEntries(
      p.columns.map((c, i) => [i, { halign: c.align ?? "left" }]),
    ),
  });

  // --- Signatures + footer on every page ---
  const totalPages = doc.getNumberOfPages();
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(120);
    doc.text(brand.footerText, margin, pageH - 20);
    doc.text(`Page ${i} of ${totalPages}`, pageW - margin, pageH - 20, { align: "right" });
    doc.text(new Date().toLocaleString(), pageW / 2, pageH - 20, { align: "center" });
  }

  doc.save(`${filename}.pdf`);
}

// -------- XLSX --------
function exportXlsx(p: ExportPayload, brand: BrandingConfig, filename: string): void {
  const headerRows: (string | number)[][] = [
    [brand.companyName],
    [[brand.address, brand.phone, brand.email].filter(Boolean).join(" · ")],
    [p.title],
    p.subtitle ? [p.subtitle] : [""],
    ...(p.meta?.map((m) => [`${m.label}:`, m.value]) ?? []),
    [""],
  ];
  const columnHeaders = p.columns.map((c) => c.header);
  const dataRows = p.rows.map((r) => p.columns.map((c) => {
    if (c.format) return c.format(r[c.key], r);
    const v = r[c.key];
    return typeof v === "number" ? v : v == null ? "" : String(v);
  }));
  const totalRow = p.totals
    ? [p.columns.map((c) => p.totals && p.totals[c.key] != null ? p.totals[c.key] : "")]
    : [];

  const aoa: (string | number)[][] = [
    ...headerRows,
    columnHeaders,
    ...dataRows,
    ...totalRow,
    [""],
    [brand.footerText],
  ];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  ws["!cols"] = p.columns.map((c) => ({ wch: c.width ?? Math.max(12, c.header.length + 2) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, p.title.slice(0, 28) || "Report");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

// -------- CSV --------
function exportCsv(p: ExportPayload, filename: string): void {
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const lines: string[] = [];
  lines.push(p.columns.map((c) => esc(c.header)).join(","));
  for (const r of p.rows) {
    lines.push(p.columns.map((c) => esc(c.format ? c.format(r[c.key], r) : r[c.key])).join(","));
  }
  if (p.totals) {
    lines.push(p.columns.map((c) => esc(p.totals && p.totals[c.key] != null ? p.totals[c.key] : "")).join(","));
  }
  const blob = new Blob([lines.join("\n")], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
