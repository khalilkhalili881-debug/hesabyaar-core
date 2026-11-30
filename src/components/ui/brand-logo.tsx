import mark from "@/assets/eKhata_logo.svg.asset.json";
import lockup from "@/assets/eKhata_lockup.svg.asset.json";
import { cn } from "@/lib/utils";

/** Official artwork is unchanged; inversion preserves contrast on dark surfaces. */
export function BrandLogo({ variant = "lockup", className }: { variant?: "mark" | "lockup"; className?: string }) {
  return <img src={variant === "mark" ? mark.url : lockup.url} alt="eKhata" className={cn("object-contain shrink-0 dark:invert", variant === "mark" ? "h-8 w-9" : "h-8 w-auto max-w-full", className)} />;
}