import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useActiveCompany, canWriteAccounting } from "@/lib/active-company";
import {
  RecurringJournalEditor, emptyLine, makeInitialHeader,
} from "@/components/accounting/RecurringJournalEditor";

export const Route = createFileRoute("/_authenticated/accounting/recurring-journals/new")({
  head: () => pageHead("Accounting \u00b7 Recurring Journals \u00b7 New | eKhata", "Accounting \u00b7 Recurring Journals \u00b7 New in eKhata: manage your business finances and daily operations."),

  component: NewRecurringJournalPage,
});

function NewRecurringJournalPage() {
  const { role, company } = useActiveCompany();
  const canEdit = canWriteAccounting(role);
  const baseCurrency = company?.base_currency_code ?? "USD";

  if (!canEdit) {
    return <div className="text-sm text-muted-foreground">You do not have permission to create recurring schedules.</div>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">New Recurring Schedule</h1>
        <p className="text-sm text-muted-foreground">Template that will generate balanced journal entries on schedule</p>
      </div>
      <RecurringJournalEditor
        mode="create"
        initialHeader={makeInitialHeader(baseCurrency)}
        initialLines={[emptyLine(baseCurrency), emptyLine(baseCurrency)]}
      />
    </div>
  );
}
