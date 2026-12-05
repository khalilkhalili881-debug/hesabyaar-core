import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import {
  DEFAULT_AUTH_SETTINGS,
  loadAuthSettings,
  saveAuthSettings,
  listOtpProviders,
  normalizePhone,
  requestOtp,
  verifyOtp,
  SUPPORTED_COUNTRIES,
  type AuthSettings,
  type OtpChannel,
} from "@/lib/auth";

export const Route = createFileRoute("/_authenticated/administration/authentication")({
  component: AuthenticationPage,
  head: () => pageHead("Administration \u00b7 Authentication | eKhata", "Administration \u00b7 Authentication in eKhata: manage your business finances and daily operations."),
});

function AuthenticationPage() {
  const [settings, setSettings] = useState<AuthSettings>(DEFAULT_AUTH_SETTINGS);
  const [countryIso, setCountryIso] = useState("AF");
  const [phone, setPhone] = useState("");
  const [channel, setChannel] = useState<OtpChannel>("sms");
  const [otpId, setOtpId] = useState<string | null>(null);
  const [code, setCode] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => setSettings(loadAuthSettings()), []);

  const normalized = useMemo(
    () => (phone.trim() ? normalizePhone(phone, countryIso) : null),
    [phone, countryIso],
  );

  const providers = listOtpProviders();

  const update = <K extends keyof AuthSettings>(key: K, value: AuthSettings[K]) => {
    const next = { ...settings, [key]: value };
    setSettings(next);
    saveAuthSettings(next);
  };

  const onRequestOtp = async () => {
    setStatus(null);
    try {
      const dest = channel === "email" ? phone.trim() : normalized?.e164 ?? "";
      if (!dest) return setStatus("Enter a destination first.");
      if (channel !== "email" && !normalized?.valid)
        return setStatus(normalized?.reason ?? "Invalid phone number.");
      const res = await requestOtp({ destination: dest, channel, countryIso2: countryIso });
      setOtpId(res.id);
      setStatus("Verification message accepted by Cloud Auth. Complete sign-in on the sign-in page.");
    } catch (e) {
      setStatus((e as Error).message);
    }
  };

  const onVerifyOtp = async () => {
    if (!otpId) return;
    const r = await verifyOtp(otpId, code);
    setStatus(
      r.ok
        ? "OTP verified successfully."
        : `Verification failed: ${r.reason} (attempts left: ${r.attemptsLeft})`,
    );
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6 p-6">
      <header className="space-y-1">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">
          Administration · v1.8.7
        </p>
        <h1 className="text-2xl font-semibold">Authentication Settings</h1>
        <p className="text-sm text-muted-foreground">
          Foundational controls for mobile verification, OTP policy, session security and
          identity providers. Certified authentication flows are preserved.
        </p>
      </header>

      {/* Methods */}
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Sign-in methods</h2>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
          {(
            [
              ["emailPassword", "Email & password"],
              ["mobileOtp", "Mobile OTP"],
              ["emailOtp", "Email OTP"],
              ["whatsappOtp", "WhatsApp OTP"],
              ["google", "Google sign-in"],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={settings.methods[k]}
                onChange={(e) =>
                  update("methods", { ...settings.methods, [k]: e.target.checked })
                }
              />
              {label}
            </label>
          ))}
        </div>
      </section>

      {/* OTP policy */}
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">OTP policy</h2>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <NumField
            label="Code length"
            value={settings.otp.length}
            onChange={(v) => update("otp", { ...settings.otp, length: v })}
          />
          <NumField
            label="TTL (seconds)"
            value={settings.otp.ttlSeconds}
            onChange={(v) => update("otp", { ...settings.otp, ttlSeconds: v })}
          />
          <NumField
            label="Max attempts"
            value={settings.otp.maxAttempts}
            onChange={(v) => update("otp", { ...settings.otp, maxAttempts: v })}
          />
          <NumField
            label="Resend cooldown (s)"
            value={settings.otp.resendCooldownSeconds}
            onChange={(v) => update("otp", { ...settings.otp, resendCooldownSeconds: v })}
          />
          <NumField
            label="Max requests / hour"
            value={settings.otp.maxRequestsPerHour}
            onChange={(v) => update("otp", { ...settings.otp, maxRequestsPerHour: v })}
          />
        </div>
      </section>

      {/* Session & devices */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 text-lg font-semibold">Sessions</h2>
          <div className="grid grid-cols-1 gap-2">
            <NumField
              label="Idle timeout (min)"
              value={settings.session.idleTimeoutMinutes}
              onChange={(v) =>
                update("session", { ...settings.session, idleTimeoutMinutes: v })
              }
            />
            <NumField
              label="Absolute timeout (hours)"
              value={settings.session.absoluteTimeoutHours}
              onChange={(v) =>
                update("session", { ...settings.session, absoluteTimeoutHours: v })
              }
            />
            <NumField
              label="Remember device (days)"
              value={settings.session.rememberDeviceDays}
              onChange={(v) =>
                update("session", { ...settings.session, rememberDeviceDays: v })
              }
            />
          </div>
        </div>
        <div className="rounded-lg border bg-card p-4">
          <h2 className="mb-3 text-lg font-semibold">Devices</h2>
          <label className="mb-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.devices.autoTrustFirstDevice}
              onChange={(e) =>
                update("devices", {
                  ...settings.devices,
                  autoTrustFirstDevice: e.target.checked,
                })
              }
            />
            Auto-trust first device per user
          </label>
          <label className="mb-2 flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={settings.devices.requireAdminApproval}
              onChange={(e) =>
                update("devices", {
                  ...settings.devices,
                  requireAdminApproval: e.target.checked,
                })
              }
            />
            Require admin approval for new devices
          </label>
          <NumField
            label="Max devices per user"
            value={settings.devices.maxDevicesPerUser}
            onChange={(v) =>
              update("devices", { ...settings.devices, maxDevicesPerUser: v })
            }
          />
        </div>
      </section>

      {/* Providers */}
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Verification providers</h2>
        <p className="mb-3 text-xs text-muted-foreground">
          Email and SMS verification are managed securely by Cloud Auth. SMS delivery
          requires a provider connected under More → Users → Auth settings → Phone settings.
          WhatsApp sign-in is not available; use SMS, email or Google. Codes are never shown here.
        </p>
        <ul className="space-y-1 text-sm">
          {providers.map((p) => (
            <li
              key={p.id}
              className="flex items-center justify-between rounded border px-2 py-1"
            >
              <span>
                <span className="mr-2 rounded bg-muted px-1.5 py-0.5 text-xs uppercase">
                  {p.channel}
                </span>
                {p.label}{" "}
                <span className="text-xs text-muted-foreground">({p.id})</span>
              </span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${p.enabled ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-700"}`}
              >
                {p.enabled ? "enabled" : "disabled"}
              </span>
            </li>
          ))}
        </ul>
      </section>

      {/* Live sandbox */}
      <section className="rounded-lg border bg-card p-4">
        <h2 className="mb-3 text-lg font-semibold">Mobile verification sandbox</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <label className="text-sm">
            <span className="mr-2 text-muted-foreground">Country</span>
            <select
              className="w-full rounded border bg-background px-2 py-1"
              value={countryIso}
              onChange={(e) => setCountryIso(e.target.value)}
            >
              {SUPPORTED_COUNTRIES.map((c) => (
                <option key={c.iso2} value={c.iso2}>
                  {c.name} ({c.dialCode})
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm md:col-span-2">
            <span className="mr-2 text-muted-foreground">
              {channel === "email" ? "Email" : "Mobile number"}
            </span>
            <input
              className="w-full rounded border bg-background px-2 py-1"
              placeholder={
                channel === "email"
                  ? "user@example.com"
                  : SUPPORTED_COUNTRIES.find((c) => c.iso2 === countryIso)?.example
              }
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />
            {channel !== "email" && normalized && (
              <div className="mt-1 text-xs text-muted-foreground">
                Normalized: <span className="font-mono">{normalized.e164}</span>{" "}
                {normalized.valid ? "· valid" : `· ${normalized.reason}`}
              </div>
            )}
          </label>
        </div>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <select
            className="rounded border bg-background px-2 py-1 text-sm"
            value={channel}
            onChange={(e) => setChannel(e.target.value as OtpChannel)}
          >
            <option value="sms">SMS</option>
            <option value="whatsapp">WhatsApp</option>
            <option value="email">Email</option>
          </select>
          <button
            className="rounded bg-primary px-3 py-1.5 text-sm text-primary-foreground"
            onClick={onRequestOtp}
          >
            Send OTP
          </button>
          {otpId && (
            <>
              <input
                className="w-32 rounded border bg-background px-2 py-1 text-sm"
                placeholder="Enter code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
              />
              <button className="rounded border px-3 py-1.5 text-sm" onClick={onVerifyOtp}>
                Verify
              </button>
            </>
          )}
        </div>
        {status && <p className="mt-2 text-sm text-muted-foreground">{status}</p>}
      </section>

      <footer className="rounded-lg border bg-muted/30 p-4 text-xs text-muted-foreground">
        These local preferences do not change Cloud Auth security policies. Configure actual
        delivery and verification policies in Auth settings. No development code bypass is enabled.
      </footer>
    </div>
  );
}

function NumField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <label className="text-sm">
      <span className="mr-2 text-muted-foreground">{label}</span>
      <input
        type="number"
        min={0}
        className="w-full rounded border bg-background px-2 py-1"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
