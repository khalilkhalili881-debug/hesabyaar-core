/** Verification is owned by Cloud Auth; never generate or verify credentials on the device. */
import { supabase } from "@/integrations/supabase/client";
import { normalizePhone } from "./phone";

export type OtpChannel = "sms" | "whatsapp" | "email";
export interface OtpPolicy {
  length: number; ttlSeconds: number; maxAttempts: number;
  resendCooldownSeconds: number; maxRequestsPerHour: number;
}
// Display hints only. Cloud Auth owns actual expiry, throttling and verification.
export const DEFAULT_OTP_POLICY: OtpPolicy = {
  length: 6, ttlSeconds: 300, maxAttempts: 5, resendCooldownSeconds: 60, maxRequestsPerHour: 6,
};
export interface OtpProvider {
  id: string; label: string; channel: OtpChannel; countries?: string[];
  send(destination: string, code: string): Promise<void>; enabled: boolean; priority: number;
}
export function registerOtpProvider(_provider: OtpProvider): never {
  throw new Error("Configure verification delivery in Cloud Auth settings, not in the browser.");
}
export function listOtpProviders(): OtpProvider[] { return []; }
export function pickProvider(_channel: OtpChannel, _countryIso2?: string): OtpProvider | null { return null; }
export interface RequestOtpInput {
  destination: string; channel: OtpChannel; countryIso2?: string; policy?: OtpPolicy;
}
export interface RequestOtpResult {
  id: string; channel: OtpChannel; destination: string; expiresAt: number; providerId: string;
}
export async function requestOtp(input: RequestOtpInput): Promise<RequestOtpResult> {
  let destination = input.destination.trim();
  if (input.channel === "email") {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(destination)) throw new Error("Enter a valid email address.");
    const { error } = await supabase.auth.signInWithOtp({
      email: destination,
      options: { shouldCreateUser: true, emailRedirectTo: `${window.location.origin}/auth-callback` },
    });
    if (error) throw error;
  } else {
    if (input.channel === "whatsapp") {
      throw new Error("WhatsApp sign-in is not available in Cloud Auth. Use SMS, email or Google.");
    }
    const phone = normalizePhone(destination, input.countryIso2);
    if (!phone.valid) throw new Error(phone.reason ?? "Invalid phone number.");
    destination = phone.e164;
    const { error } = await supabase.auth.signInWithOtp({
      phone: destination, options: { channel: "sms", shouldCreateUser: true },
    });
    if (error) throw new Error(`Mobile code could not be sent: ${error.message}. The company owner must connect SMS delivery in Auth settings.`);
  }
  return {
    // This is an address reference, not a credential. Changing it cannot bypass server verification.
    id: JSON.stringify({ channel: input.channel, destination }),
    channel: input.channel, destination,
    expiresAt: Date.now() + DEFAULT_OTP_POLICY.ttlSeconds * 1000,
    providerId: "cloud-auth",
  };
}
export interface VerifyOtpResult {
  ok: boolean; reason?: "expired" | "too_many_attempts" | "invalid" | "unknown";
  attemptsLeft: number; message?: string;
}
export async function verifyOtp(id: string, code: string, _policy?: OtpPolicy): Promise<VerifyOtpResult> {
  let request: unknown;
  try { request = JSON.parse(id); } catch { return { ok: false, reason: "unknown", attemptsLeft: 0 }; }
  if (!request || typeof request !== "object" || !("destination" in request) || !("channel" in request)
    || typeof request.destination !== "string" || !["email", "sms"].includes(String(request.channel))) {
    return { ok: false, reason: "unknown", attemptsLeft: 0 };
  }
  if (!/^\d{6}$/.test(code)) return { ok: false, reason: "invalid", attemptsLeft: 0, message: "Enter the six-digit code." };
  const { data, error } = await supabase.auth.verifyOtp(request.channel === "email"
    ? { email: request.destination, token: code, type: "email" }
    : { phone: request.destination, token: code, type: "sms" });
  if (error || !data.session) return { ok: false, reason: "invalid", attemptsLeft: 0, message: error?.message ?? "No sign-in session was created. Request a new code." };
  return { ok: true, attemptsLeft: 0 };
}