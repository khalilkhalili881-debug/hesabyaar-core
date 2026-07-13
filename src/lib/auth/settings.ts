/**
 * Authentication Settings (v1.8.7)
 * Owner / System Administrator controls. Persisted locally; certified server
 * auth is not modified.
 */
import type { OtpPolicy } from "./otp";
import { DEFAULT_OTP_POLICY } from "./otp";

export interface AuthSettings {
  otp: OtpPolicy;
  session: {
    idleTimeoutMinutes: number;
    absoluteTimeoutHours: number;
    rememberDeviceDays: number;
  };
  devices: {
    autoTrustFirstDevice: boolean;
    requireAdminApproval: boolean;
    maxDevicesPerUser: number;
  };
  methods: {
    emailPassword: boolean;
    mobileOtp: boolean;
    emailOtp: boolean;
    whatsappOtp: boolean;
    google: boolean;
  };
  policies: {
    minPasswordLength: number;
    requireMfaForAdmins: boolean;
    lockAfterFailedLogins: number;
    lockDurationMinutes: number;
  };
  providers: {
    smsProviderId: string;
    emailProviderId: string;
    whatsappProviderId: string | null;
  };
}

export const DEFAULT_AUTH_SETTINGS: AuthSettings = {
  otp: DEFAULT_OTP_POLICY,
  session: {
    idleTimeoutMinutes: 30,
    absoluteTimeoutHours: 12,
    rememberDeviceDays: 30,
  },
  devices: {
    autoTrustFirstDevice: true,
    requireAdminApproval: false,
    maxDevicesPerUser: 5,
  },
  methods: {
    emailPassword: true,
    mobileOtp: true,
    emailOtp: true,
    whatsappOtp: false,
    google: true,
  },
  policies: {
    minPasswordLength: 10,
    requireMfaForAdmins: true,
    lockAfterFailedLogins: 8,
    lockDurationMinutes: 15,
  },
  providers: {
    smsProviderId: "stub-sms",
    emailProviderId: "stub-email",
    whatsappProviderId: null,
  },
};

const KEY = "hesabyaar.auth.settings.v1";

export function loadAuthSettings(): AuthSettings {
  if (typeof localStorage === "undefined") return DEFAULT_AUTH_SETTINGS;
  const raw = localStorage.getItem(KEY);
  if (!raw) return DEFAULT_AUTH_SETTINGS;
  try {
    return { ...DEFAULT_AUTH_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_AUTH_SETTINGS;
  }
}

export function saveAuthSettings(next: AuthSettings) {
  if (typeof localStorage === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(next));
}
