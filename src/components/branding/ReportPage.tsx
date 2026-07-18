/**
 * ReportPage — unified wrapper for every /reports/* page (v2.0.5).
 *
 * Renders a standard toolbar (title + ExportMenu + optional actions)
 * followed by an on-screen BrandedReportShell that hosts the report content.
 * Every report uses this instead of hand-rolling its own header/export UI.
 */
import type { ReactNode } from "react";
import { BrandedReportShell } from "./BrandedReportShell";
import { ExportMenu } from "./ExportMenu";
import type { ExportPayload } from "@/lib/branding/export";

type Payload = Omit<ExportPayload, "kind">;

export interface ReportPageProps {
  title: string;
  subtitle?: string;
  docType: string;
  docId?: string;
  meta?: Array<{ label: string; value: string }>;
  /** Payload for the shared export pipeline. Function form is preferred so the
   *  payload reflects the latest report state at export time. */
  exportPayload: Payload | (() => Payload | Promise<Payload>);
  /** Filter/period pickers rendered above the shell (outside the printable frame). */
  toolbar?: ReactNode;
  /** Extra buttons rendered to the left of ExportMenu. */
  actions?: ReactNode;
  children: ReactNode;
}

export function ReportPage({
  title, subtitle, docType, docId, meta, exportPayload, toolbar, actions, children,
}: ReportPageProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold">{title}</h1>
          {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {actions}
          <ExportMenu payload={exportPayload} />
        </div>
      </div>
      {toolbar && <div className="rounded-lg border bg-background p-3">{toolbar}</div>}
      <BrandedReportShell title={title} subtitle={subtitle} docType={docType} docId={docId} meta={meta}>
        {children}
      </BrandedReportShell>
    </div>
  );
}
