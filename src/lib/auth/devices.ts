/**
 * Trusted Device Registry (v1.8.7)
 * Local-first record of devices for the current install. Complements — never
 * replaces — the certified Supabase session. Persisted in localStorage under
 * a company/user-scoped key.
 */

export type DeviceType = "browser" | "mobile-web" | "desktop" | "tablet" | "server" | "unknown";

export interface TrustedDevice {
  id: string;
  name: string;
  type: DeviceType;
  userAgent: string;
  platform: string;
  createdAt: string;
  lastActiveAt: string;
  trusted: boolean;
  revoked: boolean;
}

export interface AuthAuditEvent {
  id: string;
  at: string;
  kind:
    | "login_success"
    | "login_failure"
    | "otp_request"
    | "otp_verify_success"
    | "otp_verify_failure"
    | "device_added"
    | "device_revoked"
    | "session_expired"
    | "suspicious";
  detail?: string;
  deviceId?: string;
}

const DEVICE_KEY = "hesabyaar.auth.devices.v1";
const AUDIT_KEY = "hesabyaar.auth.audit.v1";
const CURRENT_KEY = "hesabyaar.auth.currentDeviceId.v1";
const AUDIT_MAX = 500;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function readDevices(): TrustedDevice[] {
  if (typeof localStorage === "undefined") return [];
  return safeParse<TrustedDevice[]>(localStorage.getItem(DEVICE_KEY), []);
}
function writeDevices(list: TrustedDevice[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(DEVICE_KEY, JSON.stringify(list));
}
function readAudit(): AuthAuditEvent[] {
  if (typeof localStorage === "undefined") return [];
  return safeParse<AuthAuditEvent[]>(localStorage.getItem(AUDIT_KEY), []);
}
function writeAudit(list: AuthAuditEvent[]) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(AUDIT_KEY, JSON.stringify(list.slice(-AUDIT_MAX)));
}
function newId(): string {
  return "d_" + Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function detectDeviceType(ua: string): DeviceType {
  const s = ua.toLowerCase();
  if (/ipad|tablet/.test(s)) return "tablet";
  if (/mobi|android|iphone/.test(s)) return "mobile-web";
  if (/electron/.test(s)) return "desktop";
  return "browser";
}

export function listDevices(): TrustedDevice[] {
  return readDevices().sort(
    (a, b) => new Date(b.lastActiveAt).getTime() - new Date(a.lastActiveAt).getTime(),
  );
}

export function auditLog(): AuthAuditEvent[] {
  return readAudit().slice().reverse();
}

export function recordAudit(event: Omit<AuthAuditEvent, "id" | "at">): AuthAuditEvent {
  const evt: AuthAuditEvent = { id: newId(), at: new Date().toISOString(), ...event };
  const list = readAudit();
  list.push(evt);
  writeAudit(list);
  return evt;
}

export function registerCurrentDevice(name?: string): TrustedDevice {
  if (typeof navigator === "undefined") {
    const stub: TrustedDevice = {
      id: newId(),
      name: name ?? "Server",
      type: "server",
      userAgent: "",
      platform: "server",
      createdAt: new Date().toISOString(),
      lastActiveAt: new Date().toISOString(),
      trusted: true,
      revoked: false,
    };
    return stub;
  }

  const existingId = localStorage.getItem(CURRENT_KEY);
  const list = readDevices();
  const now = new Date().toISOString();

  if (existingId) {
    const found = list.find((d) => d.id === existingId);
    if (found) {
      found.lastActiveAt = now;
      writeDevices(list);
      return found;
    }
  }

  const ua = navigator.userAgent || "";
  const dev: TrustedDevice = {
    id: newId(),
    name: name ?? deviceHumanName(ua),
    type: detectDeviceType(ua),
    userAgent: ua,
    platform: navigator.platform || "web",
    createdAt: now,
    lastActiveAt: now,
    trusted: false,
    revoked: false,
  };
  list.push(dev);
  writeDevices(list);
  localStorage.setItem(CURRENT_KEY, dev.id);
  recordAudit({ kind: "device_added", deviceId: dev.id, detail: dev.name });
  return dev;
}

function deviceHumanName(ua: string): string {
  if (/iphone/i.test(ua)) return "iPhone";
  if (/ipad/i.test(ua)) return "iPad";
  if (/android/i.test(ua)) return "Android device";
  if (/mac/i.test(ua)) return "Mac";
  if (/windows/i.test(ua)) return "Windows PC";
  if (/linux/i.test(ua)) return "Linux device";
  return "Browser";
}

export function trustDevice(id: string, trusted = true) {
  const list = readDevices();
  const d = list.find((x) => x.id === id);
  if (!d) return;
  d.trusted = trusted;
  writeDevices(list);
}

export function renameDevice(id: string, name: string) {
  const list = readDevices();
  const d = list.find((x) => x.id === id);
  if (!d) return;
  d.name = name;
  writeDevices(list);
}

export function revokeDevice(id: string) {
  const list = readDevices();
  const d = list.find((x) => x.id === id);
  if (!d) return;
  d.revoked = true;
  d.trusted = false;
  writeDevices(list);
  recordAudit({ kind: "device_revoked", deviceId: id, detail: d.name });
}

export function removeDevice(id: string) {
  const list = readDevices().filter((d) => d.id !== id);
  writeDevices(list);
}

export function currentDeviceId(): string | null {
  if (typeof localStorage === "undefined") return null;
  return localStorage.getItem(CURRENT_KEY);
}
