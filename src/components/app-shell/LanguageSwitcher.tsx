import { useLocale, type Locale } from "@/lib/navigation/user-prefs";
import { cn } from "@/lib/utils";

const OPTIONS: { value: Locale; label: string; name: string }[] = [
  { value: "ps", label: "پښتو", name: "Pashto" },
  { value: "fa", label: "دری", name: "Dari" },
  { value: "en", label: "EN", name: "English" },
];

/** One-click interface language switch. */
export function LanguageSwitcher({ className }: { className?: string }) {
  const { locale, setLocale } = useLocale();
  return (
    <div data-no-translate role="group" aria-label="Language" className={cn("inline-flex shrink-0 rounded-md border p-0.5", className)}>
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          lang={o.value}
          aria-pressed={locale === o.value}
          aria-label={o.name}
          onClick={() => setLocale(o.value)}
          className={cn(
            "rounded px-1.5 py-0.5 text-xs font-medium text-muted-foreground",
            locale === o.value && "bg-primary text-primary-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
