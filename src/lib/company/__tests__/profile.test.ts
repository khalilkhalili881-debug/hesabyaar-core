import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ update: vi.fn(), eq: vi.fn(), select: vi.fn(), single: vi.fn(), from: vi.fn(), upload: vi.fn(), remove: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { from: mocks.from, storage: { from: () => ({ upload: mocks.upload, remove: mocks.remove }) } } }));
import { saveCompanyProfile, normalizeLogo } from "../profile";
import { withCompanyIdentity } from "@/lib/branding/company-identity";
import { DEFAULT_BRANDING } from "@/lib/branding";

const details = { name: "Rahmani Trading", legal_name: "Rahmani Trading Ltd", business_type: "wholesale" as const,
  email: "accounts@example.com", phone: "+93701234567", address: "Kabul", country: "Afghanistan", tax_id: "TIN-123",
  base_currency_code: "AFN", fiscal_year_start_month: 1, website: "https://example.com", registration_number: "REG-123" };
beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal("navigator", { onLine: true });
  mocks.from.mockReturnValue({ update: mocks.update }); mocks.update.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ select: mocks.select }); mocks.select.mockReturnValue({ single: mocks.single });
  mocks.single.mockResolvedValue({ data: { id: "company-1" }, error: null });
});
describe("company profile persistence and shared identity", () => {
  it("saves all profile details to the selected company without altering financial configuration", async () => {
    await saveCompanyProfile("company-1", details, null, false);
    const { base_currency_code: _c, fiscal_year_start_month: _m, ...expected } = details;
    expect(mocks.update).toHaveBeenCalledWith(expected);
    expect(mocks.eq).toHaveBeenCalledWith("id", "company-1");
  });
  it("removes the company logo only when explicitly requested", async () => {
    await saveCompanyProfile("company-1", details, null, true);
    expect(mocks.update.mock.calls[0]?.[0]).toMatchObject({ logo_url: null });
  });
  it("does not report success for a rejected company update", async () => {
    mocks.single.mockResolvedValue({ data: null, error: new Error("permission denied") });
    await expect(saveCompanyProfile("company-1", details, null, false)).rejects.toThrow("permission denied");
  });
  it("does not pretend to save company settings offline", async () => {
    vi.stubGlobal("navigator", { onLine: false });
    await expect(saveCompanyProfile("company-1", details, null, false)).rejects.toThrow("internet");
    expect(mocks.update).not.toHaveBeenCalled();
  });
  it("rejects non-image logo uploads", async () => {
    await expect(normalizeLogo(new File(["bad"], "bad.svg", { type: "image/svg+xml" }))).rejects.toThrow("PNG, JPEG or WebP");
  });
  it("rejects oversized logo uploads", async () => {
    await expect(normalizeLogo(new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.png", { type: "image/png" }))).rejects.toThrow("2 MB");
  });
  it("uses current company details and clears another company's optional identity", () => {
    const brand = withCompanyIdentity({ ...DEFAULT_BRANDING, address: "Other company", logoDataUrl: "other-logo" },
      { id: "company-1", ...details, legal_name: null, tax_id: null, address: null, phone: null, email: null, logoDataUrl: "" });
    expect(brand.companyName).toBe("Rahmani Trading");
    expect(brand.logoDataUrl).toBe(""); expect(brand.address).toBe(""); expect(brand.legalName).toBe("");
  });
  it("shares the same saved logo and company details with the export configuration", () => {
    const brand = withCompanyIdentity(DEFAULT_BRANDING, { id: "company-1", ...details, logoDataUrl: "data:image/png;base64,example" });
    expect(brand.companyName).toBe("Rahmani Trading"); expect(brand.taxId).toBe("TIN-123");
    expect(brand.logoDataUrl).toBe("data:image/png;base64,example"); expect(brand.website).toBe("https://example.com");
  });
});