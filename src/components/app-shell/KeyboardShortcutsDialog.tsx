import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const SHORTCUTS: Array<{ section: string; items: Array<[string, string]> }> = [
  {
    section: "Global",
    items: [
      ["⌘ / Ctrl + K", "Open global search"],
      ["⌘ / Ctrl + B", "Toggle sidebar"],
      ["?", "Show keyboard shortcuts"],
      ["Esc", "Close dialogs / panels"],
    ],
  },
  {
    section: "Navigation",
    items: [
      ["G then D", "Go to Dashboard"],
      ["G then R", "Go to Reports"],
      ["G then I", "Go to Inventory"],
      ["G then A", "Go to Administration"],
    ],
  },
  {
    section: "Actions",
    items: [
      ["N", "New (opens quick actions menu)"],
      ["/", "Focus search"],
      ["F", "Toggle favorite on current module"],
    ],
  },
];

export function KeyboardShortcutsDialog({ open, onOpenChange }: Props) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Keyboard Shortcuts</DialogTitle>
          <DialogDescription>
            Press <kbd className="rounded border bg-muted px-1.5 text-[10px]">?</kbd> anywhere to open this list.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 pt-2">
          {SHORTCUTS.map((s) => (
            <div key={s.section}>
              <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {s.section}
              </div>
              <ul className="space-y-1.5">
                {s.items.map(([keys, label]) => (
                  <li key={keys} className="flex items-center justify-between text-sm">
                    <span className="text-foreground">{label}</span>
                    <kbd className="rounded border bg-muted px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      {keys}
                    </kbd>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
