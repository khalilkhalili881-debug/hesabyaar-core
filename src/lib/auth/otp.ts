/**
 * OTP Engine (v1.8.7)
 * Additive foundation. Uses local storage only — certified server auth is not
 * altered. Wire real SMS/email providers via `registerOtpProvider` later.
 */

export type OtpChannel = "sms" | "whatsapp" | "email";

export interface OtpPolicy {
  length: number;
  ttlSeconds: number;
  maxAttempts: number;
  resendCooldownSeconds: number;
  maxRequestsPerHour: number;
}

export const DEFAULT_OTP_POLICY: OtpPolicy = {
  length: 6,
  ttlSeconds: 300,
  maxAttempts: 5,
  resendCooldownSeconds: 60,
  maxRequestsPerHour: 6,
};

export interface OtpRecord {
  id: string;
  destination: string; // E.164 phone or email address
  channel: OtpChannel;
  codeHash: string;
  createdAt: number;
  expiresAt: number;
  attempts: number;
  verified: boolean;
}

export interface OtpProvider {
  id: string;
  label: string;
  channel: OtpChannel;
  countries?: string[]; // ISO2 filter; empty = global
  send(destination: string, code: string): Promise<void>;
  enabled: boolean;
  priority: number;
}

const providers = new Map<string, OtpProvider>();
const records = new Map<string, OtpRecord>();
const rateWindow = new Map<string, number[]>();

// ---------- Provider registry ----------
export function registerOtpProvider(p: OtpProvider) {
  providers.set(p.id, p);
}
export function listOtpProviders(): OtpProvider[] {
  return Array.from(providers.values()).sort((a, b) => a.priority - b.priority);
}
export function pickProvider(channel: OtpChannel, countryIso2?: string): OtpProvider | null {
  return (
    listOtpProviders().find(
      (p) =>
        p.enabled &&
        p.channel === channel &&
        (!p.countries || p.countries.length === 0 || (countryIso2 && p.countries.includes(countryIso2))),
    ) ?? null
  );
}

// Built-in stub provider — logs to console. Replace at deployment time.
registerOtpProvider({
  id: "stub-sms",
  label: "Console SMS (development stub)",
  channel: "sms",
  enabled: true,
  priority: 100,
  async send(destination, code) {
    // eslint-disable-next-line no-console
    console.info(`[OTP·SMS·stub] → ${destination}: ${code}`);
  },
});
registerOtpProvider({
  id: "stub-email",
  label: "Console Email (development stub)",
  channel: "email",
  enabled: true,
  priority: 100,
  async send(destination, code) {
    // eslint-disable-next-line no-console
    console.info(`[OTP·EMAIL·stub] → ${destination}: ${code}`);
  },
});

// ---------- Hashing (non-cryptographic; server-side will hash properly) ----------
function fnv1a(str: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16).padStart(8, "0");
}
function hashCode(code: string, salt: string): string {
  return fnv1a(`${salt}:${code}`);
}
function newId(): string {
  return "otp_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}
function genCode(length: number): string {
  let out = "";
  for (let i = 0; i < length; i++) out += Math.floor(Math.random() * 10);
  return out;
}

// ---------- Rate limiting ----------
function checkRate(destination: string, policy: OtpPolicy): boolean {
  const now = Date.now();
  const arr = (rateWindow.get(destination) ?? []).filter(
    (t) => now - t < 60 * 60 * 1000,
  );
  if (arr.length >= policy.maxRequestsPerHour) return false;
  arr.push(now);
  rateWindow.set(destination, arr);
  return true;
}

// ---------- Public API ----------
export interface RequestOtpInput {
  destination: string;
  channel: OtpChannel;
  countryIso2?: string;
  policy?: OtpPolicy;
}

export interface RequestOtpResult {
  id: string;
  channel: OtpChannel;
  destination: string;
  expiresAt: number;
  providerId: string;
}

export async function requestOtp(input: RequestOtpInput): Promise<RequestOtpResult> {
  const policy = input.policy ?? DEFAULT_OTP_POLICY;
  if (!checkRate(input.destination, policy)) {
    throw new Error("Too many OTP requests — please try later.");
  }
  const provider = pickProvider(input.channel, input.countryIso2);
  if (!provider) throw new Error(`No provider available for channel ${input.channel}.`);

  const code = genCode(policy.length);
  const id = newId();
  const now = Date.now();
  const rec: OtpRecord = {
    id,
    destination: input.destination,
    channel: input.channel,
    codeHash: hashCode(code, id),
    createdAt: now,
    expiresAt: now + policy.ttlSeconds * 1000,
    attempts: 0,
    verified: false,
  };
  records.set(id, rec);
  await provider.send(input.destination, code);
  return { id, channel: input.channel, destination: input.destination, expiresAt: rec.expiresAt, providerId: provider.id };
}

export interface VerifyOtpResult {
  ok: boolean;
  reason?: "expired" | "too_many_attempts" | "invalid" | "unknown";
  attemptsLeft: number;
}

export function verifyOtp(id: string, code: string, policy: OtpPolicy = DEFAULT_OTP_POLICY): VerifyOtpResult {
  const rec = records.get(id);
  if (!rec) return { ok: false, reason: "unknown", attemptsLeft: 0 };
  if (Date.now() > rec.expiresAt) return { ok: false, reason: "expired", attemptsLeft: 0 };
  if (rec.attempts >= policy.maxAttempts)
    return { ok: false, reason: "too_many_attempts", attemptsLeft: 0 };

  rec.attempts += 1;
  const expected = hashCode(code, id);
  if (expected !== rec.codeHash) {
    return { ok: false, reason: "invalid", attemptsLeft: Math.max(0, policy.maxAttempts - rec.attempts) };
  }
  rec.verified = true;
  return { ok: true, attemptsLeft: Math.max(0, policy.maxAttempts - rec.attempts) };
}

export function peekOtp(id: string): OtpRecord | null {
  return records.get(id) ?? null;
}
