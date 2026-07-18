/**
 * Reusable export button — one dropdown, three formats, one pipeline.
 * Every report page uses this instead of hand-rolling PDF/XLSX/CSV logic.
 */
import { Download, FileText, Sheet, FileType2, Loader2, FileText as FileDoc, Printer } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";
import { exportReport, type ExportPayload } from "@/lib/branding/export";
import type { ExportKind } from "@/lib/branding";

type Payload = Omit<ExportPayload, "kind">;

export interface ExportMenuProps {
  payload: Payload | (() => Payload | Promise<Payload>);
  disabled?: boolean;
  size?: "sm" | "default";
  variant?: "outline" | "secondary" | "default";
}

export function ExportMenu({ payload, disabled, size = "sm", variant = "outline" }: ExportMenuProps) {
  const [busy, setBusy] = useState<ExportKind | null>(null);
  async function run(kind: ExportKind) {
    if (busy) return;
    setBusy(kind);
    try {
      const p = typeof payload === "function" ? await payload() : payload;
      await exportReport({ ...p, kind });
      if (kind !== "print") toast.success(`${kind.toUpperCase()} exported`);
    } catch (err) {
      console.error("[export]", err);
      toast.error(`Export failed: ${(err as Error)?.message ?? "unknown"}`);
    } finally {
      setBusy(null);
    }
  }
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button size={size} variant={variant} disabled={disabled || !!busy} aria-label="Export report">
          {busy ? <Loader2 className="mr-1 h-4 w-4 animate-spin" /> : <Download className="mr-1 h-4 w-4" />}
          Export
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Download as…</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => run("pdf")}>
          <FileText className="mr-2 h-4 w-4" /> PDF (branded)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run("xlsx")}>
          <Sheet className="mr-2 h-4 w-4" /> Excel (.xlsx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run("docx")}>
          <FileDoc className="mr-2 h-4 w-4" /> Word (.docx)
        </DropdownMenuItem>
        <DropdownMenuItem onClick={() => run("csv")}>
          <FileType2 className="mr-2 h-4 w-4" /> CSV
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => run("print")}>
          <Printer className="mr-2 h-4 w-4" /> Print…
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
