import { describe, expect, it } from "vitest";
import { neutralizeCsvCell, pickWritable, TRADE_SERVER_OWNED } from "../writable-columns";

describe("pickWritable", () => {
  it("keeps listed columns and drops server-owned or unknown ones", () => {
    const out = pickWritable("business_partners", {
      display_name: "Ahmad", email: "", loyalty_points: 9999, partner_code: "X", company_id: "other", created_by: "me", bogus: 1,
    });
    expect(out).toEqual({ display_name: "Ahmad", email: null });
  });
  it("does not let a sub-record be moved to another partner", () => {
    expect(pickWritable("partner_bank_accounts", { partner_id: "p2", iban: "AF1" })).toEqual({ iban: "AF1" });
  });
  it("keeps nothing for a table without an allowlist", () => {
    expect(pickWritable("journal_entries", { status: "posted" })).toEqual({});
  });
});

describe("trade server-owned fields", () => {
  it("covers approval and posting fields", () => {
    for (const k of ["approved_by", "approved_at", "posted_at", "journal_entry_id", "stock_txn_id", "company_id"]) {
      expect(TRADE_SERVER_OWNED).toContain(k);
    }
  });
});

describe("neutralizeCsvCell", () => {
  it("prefixes formula-like text", () => {
    expect(neutralizeCsvCell("=HYPERLINK(\"x\")")).toBe("'=HYPERLINK(\"x\")");
    expect(neutralizeCsvCell("@SUM(A1)")).toBe("'@SUM(A1)");
  });
  it("leaves numbers and normal text alone", () => {
    expect(neutralizeCsvCell(-120.5)).toBe("-120.5");
    expect(neutralizeCsvCell("-120.50")).toBe("-120.50");
    expect(neutralizeCsvCell("Cash")).toBe("Cash");
    expect(neutralizeCsvCell(null)).toBe("");
  });
});

import { cssSafe } from "@/lib/branding/export";
describe("print view brand styles", () => {
  it("cannot close the style block", () => {
    expect(cssSafe("Inter</style><script>alert(1)</script>")).not.toMatch(/[<>/]/);
    expect(cssSafe("#0f172a")).toBe("#0f172a");
  });
});
