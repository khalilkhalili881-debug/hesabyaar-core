import { describe, expect, it } from "vitest";
import { openBalance, sumPaidByInvoice } from "../open-balance";

describe("invoice unpaid amount", () => {
  it("is the invoice total minus posted payments matched to it", () => {
    const paid = sumPaidByInvoice([
      { target_id: "a", amount: 300 },
      { target_id: "a", amount: "200" },
      { target_id: "b", amount: 50 },
    ]);
    const inv = { id: "a", total: 1000, status: "invoiced", journal_entry_id: "j1" };
    expect(openBalance(inv, paid.get("a") ?? 0)).toEqual({ paid: 500, open: 500 });
  });
  it("never goes below zero when overpaid", () => {
    const inv = { id: "a", total: 100, status: "invoiced", journal_entry_id: "j1" };
    expect(openBalance(inv, 150).open).toBe(0);
  });
  it("counts nothing for drafts, cancelled or unposted invoices", () => {
    expect(openBalance({ id: "a", total: 100, status: "draft", journal_entry_id: null }, 0).open).toBe(0);
    expect(openBalance({ id: "a", total: 100, status: "cancelled", journal_entry_id: "j" }, 0).open).toBe(0);
    expect(openBalance({ id: "a", total: 100, status: "invoiced", journal_entry_id: null }, 0).open).toBe(0);
  });
});
