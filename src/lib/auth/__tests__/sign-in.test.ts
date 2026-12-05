import { beforeEach, describe, expect, it, vi } from "vitest";
import { firstSignInDestination, safeReturnPath } from "../navigation";

const auth = vi.hoisted(() => ({ signInWithOtp: vi.fn(), verifyOtp: vi.fn(), getUser: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth } }));
import { requestOtp, verifyOtp } from "../otp";

beforeEach(() => { vi.clearAllMocks(); });

describe("first sign-in company setup", () => {
  it("automatically starts setup for a user with no company", () => {
    expect(firstSignInDestination(0, "/reports/pnl")).toBe("/onboarding");
  });
  it("opens the dashboard for a returning company member", () => {
    expect(firstSignInDestination(1, undefined)).toBe("/dashboard");
  });
  it("returns to the requested same-origin page after Google sign-in", () => {
    expect(firstSignInDestination(1, "/trade/sales-invoices/new")).toBe("/trade/sales-invoices/new");
  });
  it.each(["https://other.example", "//other.example", "/\\other.example", "/auth", "/auth-callback", "/reset-password", "/\nother"])("rejects unsafe or looping return paths: %s", (path) => {
    expect(safeReturnPath(path)).toBeNull();
  });
});

describe("real mobile sign-in", () => {
  it("normalizes an Afghan number and requests a code from Auth, never locally", async () => {
    auth.signInWithOtp.mockResolvedValue({ error: null });
    const request = await requestOtp({ destination: "0701234567", channel: "sms" });
    expect(auth.signInWithOtp).toHaveBeenCalledWith({ phone: "+93701234567", options: { channel: "sms", shouldCreateUser: true } });
    expect(request.destination).toBe("+93701234567");
  });
  it("does not pretend a code was sent when the provider is unconnected", async () => {
    auth.signInWithOtp.mockResolvedValue({ error: { message: "Phone provider disabled" } });
    await expect(requestOtp({ destination: "0701234567", channel: "sms" })).rejects.toThrow("Phone provider disabled");
  });
  it("only accepts a code when Auth returns a real session", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: { user: { id: "test-user" } } }, error: null });
    const result = await verifyOtp(JSON.stringify({ destination: "+93701234567", channel: "sms" }), "123456");
    expect(auth.verifyOtp).toHaveBeenCalledWith({ phone: "+93701234567", token: "123456", type: "sms" });
    expect(result.ok).toBe(true);
  });
  it("rejects invalid codes even if a browser address reference is forged", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: null }, error: { message: "Invalid code" } });
    expect((await verifyOtp(JSON.stringify({ destination: "+93701234567", channel: "sms" }), "111111")).ok).toBe(false);
  });
  it("cannot report sign-in success without a session", async () => {
    auth.verifyOtp.mockResolvedValue({ data: { session: null }, error: null });
    expect((await verifyOtp(JSON.stringify({ destination: "owner@example.com", channel: "email" }), "123456")).ok).toBe(false);
  });
  it("rejects WhatsApp rather than substituting an unsupported or fake provider", async () => {
    await expect(requestOtp({ destination: "0701234567", channel: "whatsapp" })).rejects.toThrow("not available");
    expect(auth.signInWithOtp).not.toHaveBeenCalled();
  });
  it("rejects malformed codes before contacting Auth", async () => {
    expect((await verifyOtp(JSON.stringify({ destination: "+93701234567", channel: "sms" }), "abc")).ok).toBe(false);
    expect(auth.verifyOtp).not.toHaveBeenCalled();
  });
});