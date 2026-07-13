import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

export type ExportColumn<T> = { header: string; accessor: (row: T) => string | number | null | undefined };

export function exportToExcel<T>(filename: string, columns: ExportColumn<T>[], rows: T[]) {
  const data = rows.map((r) => {
    const o: Record<string, unknown> = {};
    columns.forEach((c) => (o[c.header] = c.accessor(r) ?? ""));
    return o;
  });
  const ws = XLSX.utils.json_to_sheet(data);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "Sheet1");
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportToCsv<T>(filename: string, columns: ExportColumn<T>[], rows: T[]) {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? "" : String(v);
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
  const doc = new jsPDF();
  doc.text(title, 14, 14);
  autoTable(doc, {
    startY: 20,
    head: [columns.map((c) => c.header)],
    body: rows.map((r) => columns.map((c) => String(c.accessor(r) ?? ""))),
    styles: { fontSize: 9 },
  });
  doc.save(`${title}.pdf`);
}

export function printTable<T>(title: string, columns: ExportColumn<T>[], rows: T[]) {
  const html = `<html><head><title>${title}</title><style>
    body{font-family:system-ui,sans-serif;padding:24px}
    h1{font-size:18px;margin:0 0 16px}
    table{border-collapse:collapse;width:100%;font-size:12px}
    th,td{border:1px solid #ddd;padding:6px 10px;text-align:left}
    th{background:#f5f5f5}
  </style></head><body>
    <h1>${title}</h1>
    <table><thead><tr>${columns.map((c) => `<th>${c.header}</th>`).join("")}</tr></thead>
    <tbody>${rows
      .map(
        (r) =>
          `<tr>${columns.map((c) => `<td>${String(c.accessor(r) ?? "")}</td>`).join("")}</tr>`,
      )
      .join("")}</tbody></table>
    <script>window.onload=()=>{window.print();}</script>
  </body></html>`;
  const w = window.open("", "_blank");
  if (w) {
    w.document.write(html);
    w.document.close();
  }
}
