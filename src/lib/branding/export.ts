/**
 * Shared Export Pipeline (v2.0.5)
 *
 * ONE entry point that every report uses: `exportReport({ kind, ... })`.
 * Formats: PDF (jsPDF + autoTable), XLSX (SheetJS), CSV (native).
 * All formats inherit the current BrandingConfig automatically.
 */
import { neutralizeCsvCell } from "@/lib/security/writable-columns";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import * as XLSX from "xlsx";
import {
  Document, Packer, Paragraph, Table as DocxTable, TableRow as DocxRow,
  TableCell as DocxCell, TextRun, HeadingLevel, AlignmentType, WidthType,
  ShadingType, BorderStyle, ImageRun,
} from "docx";
import { loadBranding, type BrandingConfig, type ExportKind } from "./index";
import { rememberCompanyIdentity, withCompanyIdentity } from "./company-identity";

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
  let brand = payload.branding ?? loadBranding();
  const companyId = typeof window === "undefined" ? null : localStorage.getItem("hy_active_company");
  if (companyId && navigator.onLine) {
    const { fetchCompanyProfile } = await import("@/lib/company/profile");
    const company = await fetchCompanyProfile(companyId);
    if (company.logoError) throw new Error("Company logo could not be loaded. Try exporting again.");
    rememberCompanyIdentity(company);
    brand = withCompanyIdentity(brand, company);
  }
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
  let nameX = margin;
  if (brand.showLogo && brand.logoDataUrl) {
    const image = doc.getImageProperties(brand.logoDataUrl);
    const scale = 36 / Math.max(image.width, image.height);
    doc.addImage(brand.logoDataUrl, "PNG", margin, margin - 12, image.width * scale, image.height * scale);
    nameX += 48;
  }
  const nameLines = doc.splitTextToSize(brand.companyName, pageW - margin - nameX);
  doc.text(nameLines, nameX, margin + 6);
  let headerY = margin + 6 + nameLines.length * 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(90);
  const contactLine = [brand.legalName, brand.taxId, brand.address, brand.phone, brand.email, brand.website].filter(Boolean).join(" · ");
  if (contactLine) {
    const lines = doc.splitTextToSize(contactLine, pageW - margin * 2);
    doc.text(lines, margin, headerY);
    headerY += lines.length * 12;
  }
  headerY += 14;

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.setTextColor(brand.primaryColor);
  const titleLines = doc.splitTextToSize(p.title, pageW - margin * 2);
  doc.text(titleLines, margin, headerY);
  headerY += titleLines.length * 17;
  if (p.subtitle) {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.setTextColor(90);
    const lines = doc.splitTextToSize(p.subtitle, pageW - margin * 2);
    doc.text(lines, margin, headerY);
    headerY += lines.length * 12;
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
  let cursorY = headerY + 12;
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
    const s = neutralizeCsvCell(v);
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

// -------- DOCX --------
function hexToRgb(hex: string): string {
  return hex.replace("#", "").padEnd(6, "0").slice(0, 6).toUpperCase();
}
async function exportDocx(p: ExportPayload, brand: BrandingConfig, filename: string): Promise<void> {
  const primary = hexToRgb(brand.primaryColor);
  const accent = hexToRgb(brand.accentColor);
  const border = { style: BorderStyle.SINGLE, size: 4, color: "CCCCCC" };
  const cellBorders = { top: border, bottom: border, left: border, right: border };

  const headerRow = new DocxRow({
    tableHeader: true,
    children: p.columns.map((c) => new DocxCell({
      borders: cellBorders,
      shading: { fill: primary, type: ShadingType.CLEAR, color: "auto" },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        alignment: c.align === "right" ? AlignmentType.RIGHT : c.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [new TextRun({ text: c.header, bold: true, color: "FFFFFF", font: "Arial", size: 20 })],
      })],
    })),
  });

  const bodyRows = p.rows.map((r) => new DocxRow({
    children: p.columns.map((c) => {
      const v = toRowValues(r, [c])[0];
      return new DocxCell({
        borders: cellBorders,
        margins: { top: 60, bottom: 60, left: 120, right: 120 },
        children: [new Paragraph({
          alignment: c.align === "right" ? AlignmentType.RIGHT : c.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT,
          children: [new TextRun({ text: v, font: "Arial", size: 18 })],
        })],
      });
    }),
  }));

  const totalRow = p.totals ? [new DocxRow({
    children: p.columns.map((c) => new DocxCell({
      borders: cellBorders,
      shading: { fill: accent, type: ShadingType.CLEAR, color: "auto" },
      margins: { top: 80, bottom: 80, left: 120, right: 120 },
      children: [new Paragraph({
        alignment: c.align === "right" ? AlignmentType.RIGHT : c.align === "center" ? AlignmentType.CENTER : AlignmentType.LEFT,
        children: [new TextRun({
          text: p.totals && p.totals[c.key] != null ? String(p.totals[c.key]) : "",
          bold: true, color: "FFFFFF", font: "Arial", size: 20,
        })],
      })],
    })),
  })] : [];

  const table = new DocxTable({
    width: { size: 9360, type: WidthType.DXA },
    rows: [headerRow, ...bodyRows, ...totalRow],
  });

  const contactLine = [brand.address, brand.phone, brand.email].filter(Boolean).join(" · ");
  const metaParas = (p.meta ?? []).map((m) => new Paragraph({
    children: [
      new TextRun({ text: `${m.label}: `, bold: true, font: "Arial", size: 18 }),
      new TextRun({ text: m.value, font: "Arial", size: 18 }),
    ],
  }));

  const doc = new Document({
    styles: {
      default: { document: { run: { font: "Arial", size: 20 } } },
    },
    sections: [{
      properties: {
        page: {
          size: { width: 12240, height: 15840 },
          margin: { top: 1080, right: 1080, bottom: 1080, left: 1080 },
        },
      },
      children: [
        ...(brand.showLogo && brand.logoDataUrl?.startsWith("data:image/png;base64,") ? [new Paragraph({
          children: [new ImageRun({ type: "png", data: Uint8Array.from(atob(brand.logoDataUrl.split(",")[1] ?? ""), (c) => c.charCodeAt(0)), transformation: { width: 48, height: 48 } })],
        })] : []),
        new Paragraph({
          children: [new TextRun({ text: brand.companyName, bold: true, size: 32, color: primary, font: "Arial" })],
        }),
        ...(contactLine ? [new Paragraph({
          children: [new TextRun({ text: contactLine, size: 18, color: "666666", font: "Arial" })],
        })] : []),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({
          heading: HeadingLevel.HEADING_1,
          children: [new TextRun({ text: p.title, bold: true, size: 28, color: primary, font: "Arial" })],
        }),
        ...(p.subtitle ? [new Paragraph({
          children: [new TextRun({ text: p.subtitle, size: 20, color: "666666", italics: true, font: "Arial" })],
        })] : []),
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        ...metaParas,
        ...(metaParas.length ? [new Paragraph({ children: [new TextRun({ text: "" })] })] : []),
        table,
        new Paragraph({ children: [new TextRun({ text: "" })] }),
        new Paragraph({
          children: [new TextRun({ text: brand.footerText, size: 16, color: "888888", font: "Arial" })],
        }),
        new Paragraph({
          children: [new TextRun({ text: `Generated: ${new Date().toLocaleString()}`, size: 14, color: "888888", font: "Arial" })],
        }),
      ],
    }],
  });

  const blob = await Packer.toBlob(doc);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `${filename}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// -------- PRINT --------
function exportPrint(p: ExportPayload, brand: BrandingConfig): void {
  const w = window.open("", "_blank", "width=1000,height=800");
  if (!w) return;
  const contactLine = [brand.address, brand.phone, brand.email].filter(Boolean).join(" · ");
  const rowsHtml = p.rows.map((r) =>
    `<tr>${p.columns.map((c) => {
      const v = c.format ? c.format(r[c.key], r) : (r[c.key] == null ? "" : String(r[c.key]));
      const align = c.align === "right" ? "right" : c.align === "center" ? "center" : "left";
      return `<td style="text-align:${align};padding:6px 8px;border-bottom:1px solid #eee">${escapeHtml(v)}</td>`;
    }).join("")}</tr>`
  ).join("");
  const totalsHtml = p.totals ? `<tr>${p.columns.map((c) => {
    const v = p.totals && p.totals[c.key] != null ? String(p.totals[c.key]) : "";
    const align = c.align === "right" ? "right" : c.align === "center" ? "center" : "left";
    return `<td style="text-align:${align};padding:8px;background:${cssSafe(brand.accentColor)};color:#fff;font-weight:700">${escapeHtml(v)}</td>`;
  }).join("")}</tr>` : "";
  const metaHtml = (p.meta ?? []).map((m) =>
    `<div style="min-width:150px"><div style="color:#888;font-size:11px">${escapeHtml(m.label)}</div><div style="font-weight:600">${escapeHtml(m.value)}</div></div>`
  ).join("");

  w.document.open();
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(p.title)}</title>
<style>
  body{font-family:${cssSafe(brand.bodyFont)},Arial,sans-serif;color:#111;margin:24px;background:#fff}
  header{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:3px solid ${cssSafe(brand.primaryColor)};padding-bottom:12px;margin-bottom:16px}
  h1{margin:0;color:${cssSafe(brand.primaryColor)};font-family:${cssSafe(brand.headerFont)},Arial,sans-serif}
  h2{margin:0;color:${cssSafe(brand.primaryColor)};font-size:20px;font-family:${cssSafe(brand.headerFont)},Arial,sans-serif}
  .contact{color:#666;font-size:12px;margin-top:4px}
  .subtitle{color:#666;font-size:12px}
  .meta{display:flex;flex-wrap:wrap;gap:16px;background:#f5f5f5;padding:10px;border-radius:6px;margin-bottom:12px}
  table{width:100%;border-collapse:collapse;font-size:12px}
  thead th{background:${cssSafe(brand.primaryColor)};color:#fff;padding:8px;text-align:left}
  tr:nth-child(even){background:#fafafa}
  footer{margin-top:20px;border-top:1px solid #ddd;padding-top:8px;color:#888;font-size:11px;display:flex;justify-content:space-between}
  @media print { body{margin:0} .no-print{display:none} }
</style></head><body>
<header>
  <div>${brand.showLogo && brand.logoDataUrl ? `<img src="${escapeHtml(brand.logoDataUrl)}" alt="" style="width:48px;height:48px;object-fit:contain">` : ""}<h2>${escapeHtml(brand.companyName)}</h2><div class="contact">${escapeHtml(contactLine)}</div><div class="contact">${escapeHtml([brand.legalName, brand.taxId, brand.website].filter(Boolean).join(" · "))}</div></div>
  <div style="text-align:right"><h1>${escapeHtml(p.title)}</h1>${p.subtitle ? `<div class="subtitle">${escapeHtml(p.subtitle)}</div>` : ""}</div>
</header>
${metaHtml ? `<div class="meta">${metaHtml}</div>` : ""}
<table>
  <thead><tr>${p.columns.map((c) => {
    const align = c.align === "right" ? "right" : c.align === "center" ? "center" : "left";
    return `<th style="text-align:${align}">${escapeHtml(c.header)}</th>`;
  }).join("")}</tr></thead>
  <tbody>${rowsHtml}${totalsHtml}</tbody>
</table>
<footer><span>${escapeHtml(brand.footerText)}</span><span>${escapeHtml(new Date().toLocaleString())}</span></footer>
<script>window.addEventListener('load',()=>{setTimeout(()=>window.print(),200)})</script>
</body></html>`);
  w.document.close();
}

function escapeHtml(s: string): string {
  return String(s ?? "").replace(/[&<>"']/g, (c) => (
    { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string
  ));
}

/** Brand colors and font names go into a style block; keep only characters such values use. */
export function cssSafe(s: string): string {
  return String(s ?? "").replace(/[^a-zA-Z0-9 #,.%()-]/g, "");
}
