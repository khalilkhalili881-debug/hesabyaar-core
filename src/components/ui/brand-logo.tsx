import { cn } from "@/lib/utils";

/** Official Open Wing "ek" mark: left leaf "e" in brand emerald, right leaf "k" in brand sky. */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="15 14 74 66" role="img" aria-label="eKhata" className={cn("shrink-0", className)}>
      <path className="fill-brand-e" fillRule="evenodd" d="M 45 28 C 29 28 17 38 17 53 C 17 68 29 78 45 78 H 49 V 68 H 45 C 35 68 27.5 61.5 27.5 53 H 49 V 47 H 28 C 29.5 38 35.5 34.5 45 34.5 H 49 V 28 H 45 Z" />
      <polygon className="fill-brand-k" points="53,16 62,16 62,45 74,32 86,32 71,48 87,78 75,78 62,53 62,78 53,78" />
    </svg>
  );
}

export function BrandLogo({ variant = "lockup", className }: { variant?: "mark" | "lockup"; className?: string }) {
  if (variant === "mark") return <Mark className={cn("h-8 w-9", className)} />;
  return (
    <span className={cn("inline-flex h-8 shrink-0 items-center gap-2", className)}>
      <Mark className="h-full w-auto" />
      <span aria-hidden="true" className="text-[1.35em] font-semibold leading-none tracking-tight">
        <span className="text-brand-e">e</span><span className="text-brand-k">Khata</span>
      </span>
    </span>
  );
}
