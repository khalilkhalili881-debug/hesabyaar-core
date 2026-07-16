/**
 * Reusable branded shell for on-screen and print/PDF report views.
 * Wraps children in a paper-sized frame with the company header, footer,
 * optional watermark, and optional signature block + verification QR.
 *
 * The same component is used by:
 *  - The Report Designer live preview
 *  - Every printable report page (P&L, Balance Sheet, Trade docs, etc.)
 *  - The PDF exporter (rendered to canvas via html2canvas fallback)
 */
import { QRCodeSVG } from "qrcode.react";
import { useBranding } from "@/lib/branding/hooks";
import { buildVerificationUrl } from "@/lib/branding";
import { cn } from "@/lib/utils";

export interface BrandedReportShellProps {
  title: string;
  subtitle?: string;
  docType: string;
  docId?: string;
  meta?: Array<{ label: string; value: string }>;
  children: React.ReactNode;
  /** When true, adds print-friendly page paddings & page-break controls. */
  print?: boolean;
  className?: string;
}

export function BrandedReportShell({
  title, subtitle, docType, docId, meta, children, print, className,
}: BrandedReportShellProps) {
  const brand = useBranding();
  const verificationUrl = docId ? buildVerificationUrl(brand, docType, docId) : undefined;

  return (
    <div
      className={cn(
        "relative mx-auto w-full max-w-[900px] bg-card text-card-foreground shadow-sm border rounded-md",
        print && "print:shadow-none print:border-0 print:rounded-none",
        className,
      )}
      style={{ fontFamily: brand.bodyFont }}
    >
      {brand.showWatermark && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          <span
            className="rotate-[-30deg] select-none whitespace-nowrap text-[8rem] font-black opacity-[0.06]"
            style={{ color: brand.primaryColor }}
          >
            {brand.watermarkText}
          </span>
        </div>
      )}

      {/* Header */}
      <header
        className="flex items-start justify-between gap-4 border-b p-6"
        style={{ borderColor: brand.primaryColor + "22" }}
      >
        <div className="flex min-w-0 items-center gap-3">
          {brand.showLogo && brand.logoDataUrl ? (
            <img src={brand.logoDataUrl} alt="" className="h-12 w-12 shrink-0 rounded object-contain" />
          ) : (
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded font-bold text-white"
              style={{ background: brand.primaryColor }}
            >
              {brand.companyName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <div
              className="truncate text-lg font-bold"
              style={{ color: brand.primaryColor, fontFamily: brand.headerFont }}
            >
              {brand.companyName}
            </div>
            <div className="truncate text-xs text-muted-foreground">
              {[brand.address, brand.phone, brand.email].filter(Boolean).join(" · ") || brand.legalName || ""}
            </div>
          </div>
        </div>
        <div className="shrink-0 text-right">
          <h1
            className="text-xl font-bold leading-tight"
            style={{ color: brand.primaryColor, fontFamily: brand.headerFont }}
          >
            {title}
          </h1>
          {subtitle && <p className="text-xs text-muted-foreground">{subtitle}</p>}
          {docId && <p className="mt-1 text-[10px] uppercase tracking-wide text-muted-foreground">#{docId}</p>}
        </div>
      </header>

      {/* Meta strip */}
      {meta && meta.length > 0 && (
        <div className="grid grid-cols-2 gap-3 border-b bg-muted/30 px-6 py-3 text-xs sm:grid-cols-4">
          {meta.map((m) => (
            <div key={m.label} className="min-w-0">
              <div className="text-muted-foreground">{m.label}</div>
              <div className="truncate font-medium">{m.value}</div>
            </div>
          ))}
        </div>
      )}

      {/* Body */}
      <section className="relative p-6">{children}</section>

      {/* Signatures + QR */}
      {(brand.signatures.some((s) => s.enabled) || (brand.showQr && verificationUrl)) && (
        <section className="flex flex-wrap items-end justify-between gap-6 border-t px-6 py-6">
          <div className="flex flex-wrap gap-8">
            {brand.signatures.filter((s) => s.enabled).map((s) => (
              <div key={s.id} className="min-w-[140px] text-xs">
                <div className="mb-8 border-b" style={{ borderColor: brand.primaryColor + "55" }} />
                <div className="font-semibold">{s.label}</div>
                {s.name && <div className="text-muted-foreground">{s.name}</div>}
                {s.role && <div className="text-muted-foreground">{s.role}</div>}
              </div>
            ))}
          </div>
          {brand.showQr && verificationUrl && (
            <div className="text-center text-[10px] text-muted-foreground">
              <QRCodeSVG value={verificationUrl} size={72} level="M" />
              <div className="mt-1">Scan to verify</div>
            </div>
          )}
        </section>
      )}

      {/* Footer */}
      <footer
        className="flex flex-wrap items-center justify-between gap-2 border-t px-6 py-3 text-[10px] text-muted-foreground"
        style={{ borderColor: brand.primaryColor + "22" }}
      >
        <span>{brand.footerText}</span>
        <span>{new Date().toLocaleString()}</span>
      </footer>
    </div>
  );
}
