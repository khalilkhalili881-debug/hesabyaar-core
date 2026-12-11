import { describe, expect, it } from "vitest";
import { translate } from "../index";

describe("runtime message translation", () => {
  it("keeps the number or name inside a translated message", () => {
    expect(translate("Posted INV-0012", "fa")).toBe("INV-0012 ثبت شد");
    expect(translate("Notifications (3 unread)", "ps")).toBe("خبرتیاوې (3 نالوستي)");
  });
  it("reorders numbered placeholders", () => {
    expect(translate("2 of 9 entries · captured on this device", "fa")).toBe("2 از 9 ثبت · در این دستگاه ذخیره شده");
  });
  it("prefers the most specific message and leaves English untouched", () => {
    expect(translate("Posting rule SALES_INVOICE is missing accounts", "fa")).toBe("قاعدهٔ ثبت SALES_INVOICE حساب ندارد");
    expect(translate("Posted INV-0012", "en")).toBe("Posted INV-0012");
  });

describe("sentences with a value in the middle", () => {
  it("translates the sign-in code prompt", () => {
    expect(translate("Enter the 6-digit code", "ps")).toBe("6 رقمي کوډ ولیکئ");
    expect(translate("Enter the 6-digit code", "fa")).toBe("کود 6 رقمی را وارد کنید");
  });
  it("translates a sentence without a value", () => {
    expect(translate("No outstanding customer invoices for this partner.", "fa")).not.toMatch(/[A-Za-z]{3}/);
  });
});
});
