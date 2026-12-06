import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({ getUser: vi.fn(), insert: vi.fn(), select: vi.fn(), eq: vi.fn(), single: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getUser: mocks.getUser }, from: mocks.from } }));
import { createCompanyFromSetup, companySetupSchema } from "../company-setup";

const details = {
  name: "Rahmani Trading", legal_name: "Rahmani Trading Ltd", business_type: "wholesale" as const,
  email: "accounts@example.com", phone: "+93701234567", address: "Kabul", country: "Afghanistan", tax_id: "TIN-123",
  base_currency_code: "AFN", fiscal_year_start_month: 1,
};
beforeEach(() => {
  vi.clearAllMocks();
  mocks.getUser.mockResolvedValue({ data: { user: { id: "test-owner" } }, error: null });
  mocks.from.mockReturnValue({ insert: mocks.insert, select: mocks.select });
  mocks.insert.mockResolvedValue({ error: null });
  mocks.select.mockReturnValue({ eq: mocks.eq });
  mocks.eq.mockReturnValue({ single: mocks.single });
  mocks.single.mockResolvedValue({ data: { id: "company-1", name: details.name }, error: null });
});
describe("company setup persistence", () => {
  it("persists every collected company detail with the verified creator", async () => {
    await createCompanyFromSetup(details);
    expect(mocks.from).toHaveBeenCalledWith("companies");
    expect(mocks.insert).toHaveBeenCalledWith({ ...details, id: expect.any(String), created_by: "test-owner" });
  });
  it("does not save for a signed-out user", async () => {
    mocks.getUser.mockResolvedValue({ data: { user: null }, error: null });
    await expect(createCompanyFromSetup(details)).rejects.toThrow("sign in again");
    expect(mocks.insert).not.toHaveBeenCalled();
  });
  it("surfaces database failure instead of confirming a company", async () => {
    mocks.insert.mockResolvedValue({ error: { message: "Company save rejected" } });
    await expect(createCompanyFromSetup(details)).rejects.toThrow("Company save rejected");
  });
  it("supports Afghan afghani as the company's base currency", () => {
    expect(companySetupSchema.parse(details).base_currency_code).toBe("AFN");
  });
});