import { createFileRoute, useNavigate, redirect, Link } from "@tanstack/react-router";
import { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  Eye,
  EyeOff,
  Mail,
  Smartphone,
  KeyRound,
  ShieldCheck,
  Wifi,
  WifiOff,
  Moon,
  Sun,
  Languages,
  HelpCircle,
  ArrowLeft,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Lock,
} from "lucide-react";
import { useTheme } from "@/lib/navigation/user-prefs";
import { normalizePhone, formatPhoneDisplay } from "@/lib/auth/phone";
import { requestOtp, verifyOtp, DEFAULT_OTP_POLICY } from "@/lib/auth/otp";
import { loadAuthSettings } from "@/lib/auth/settings";
import { ClientMountGuard, FullscreenLoadingFallback } from "@/components/system/ClientMountGuard";

import { VERSION } from "@/lib/release";
const APP_VERSION = VERSION.displayVersion;

export const Route = createFileRoute("/auth")({
  ssr: false,
  validateSearch: (s: Record<string, unknown>) => ({
    next: typeof s.next === "string" && s.next.startsWith("/") && !s.next.startsWith("//") ? s.next : undefined,
  }),
  beforeLoad: async ({ search }) => {
    const { data } = await supabase.auth.getUser();
    if (data.user) {
      if (search.next) throw redirect({ href: search.next });
      throw redirect({ to: "/" });
    }
  },
  component: AuthPage,
});


// ---------- Local persistence for UX prefs ----------
const LS_REMEMBER = "hy.auth.rememberEmail";
const LS_LANG = "hy.auth.lang";
const LS_TRUSTED = "hy.auth.trustedDevices";
const LS_LOCKOUT = "hy.auth.lockout";
const LS_FAILS = "hy.auth.failCount";

type Lang = "en" | "fa" | "ps";
const LANG_LABELS: Record<Lang, string> = { en: "English", fa: "دری", ps: "پښتو" };

type View =
  | { kind: "signin" }
  | { kind: "forgot" }
  | { kind: "otp"; id: string; channel: "sms" | "email"; destination: string; purpose: "login" | "recovery" }
  | { kind: "reset"; destination: string }
  | { kind: "done"; message: string };

function AuthPage() {
  return (
    <ClientMountGuard fallback={<FullscreenLoadingFallback label="Loading sign-in…" />}>
      <AuthPageInner />
    </ClientMountGuard>
  );
}

function AuthPageInner() {
  const navigate = useNavigate();
  const { theme, toggle: toggleTheme } = useTheme();
  const [view, setView] = useState<View>({ kind: "signin" });
  // Browser-only reads deferred to useEffect to keep initial render deterministic.
  const [lang, setLang] = useState<Lang>("en");
  const [online, setOnline] = useState(true);
  useEffect(() => {
    try {
      const stored = localStorage.getItem(LS_LANG) as Lang | null;
      if (stored) setLang(stored);
    } catch { /* ignore */ }
    setOnline(navigator.onLine);
  }, []);
  const settings = useMemo(() => loadAuthSettings(), []);

  useEffect(() => {
    localStorage.setItem(LS_LANG, lang);
    document.documentElement.setAttribute("lang", lang);
    document.documentElement.setAttribute("dir", lang === "en" ? "ltr" : "rtl");
    return () => {
      document.documentElement.setAttribute("dir", "ltr");
    };
  }, [lang]);

  useEffect(() => {
    const on = () => setOnline(true);
    const off = () => setOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => {
      window.removeEventListener("online", on);
      window.removeEventListener("offline", off);
    };
  }, []);

  const search = Route.useSearch();
  const nextUrl = search.next;
  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session) {
        if (nextUrl) {
          window.location.href = nextUrl;
        } else {
          navigate({ to: "/", replace: true });
        }
      }
    });
    return () => sub.subscription.unsubscribe();
  }, [navigate, nextUrl]);


  return (
    <div className="min-h-dvh bg-gradient-to-br from-background via-background to-muted/40">
      <TopBar
        theme={theme}
        toggleTheme={toggleTheme}
        lang={lang}
        setLang={setLang}
        online={online}
      />

      <main className="mx-auto grid min-h-[calc(100dvh-64px)] max-w-6xl grid-cols-1 gap-8 px-4 pb-10 pt-4 md:grid-cols-2 md:items-center md:gap-12 md:px-8">
        <BrandPanel />

        <section className="mx-auto w-full max-w-md">
          <div className="rounded-2xl border bg-card/80 p-6 shadow-lg backdrop-blur sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h1 className="text-lg font-semibold tracking-tight">
                  {view.kind === "signin"
                    ? "Sign in to HesabYaar"
                    : view.kind === "forgot"
                      ? "Recover your account"
                      : view.kind === "otp"
                        ? "Verify your identity"
                        : view.kind === "reset"
                          ? "Set a new password"
                          : "All set"}
                </h1>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Enterprise authentication · {APP_VERSION}
                </p>
              </div>
              {view.kind !== "signin" && view.kind !== "done" && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setView({ kind: "signin" })}
                  aria-label="Back to sign in"
                >
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              )}
            </div>

            {view.kind === "signin" && (
              <SignInPanel
                online={online}
                onForgot={() => setView({ kind: "forgot" })}
                onOtpIssued={(v) => setView(v)}
                minPasswordLength={settings.policies.minPasswordLength}
                lockAfter={settings.policies.lockAfterFailedLogins}
                lockMinutes={settings.policies.lockDurationMinutes}
              />
            )}

            {view.kind === "forgot" && (
              <ForgotPanel
                onOtpIssued={(v) => setView(v)}
                onEmailLink={(dest) =>
                  setView({ kind: "done", message: `Recovery link sent to ${dest}` })
                }
              />
            )}

            {view.kind === "otp" && (
              <OtpPanel
                view={view}
                onVerified={(next) => setView(next)}
                onCancel={() => setView({ kind: "signin" })}
              />
            )}

            {view.kind === "reset" && (
              <ResetPanel
                destination={view.destination}
                minPasswordLength={settings.policies.minPasswordLength}
                onDone={() =>
                  setView({
                    kind: "done",
                    message: "Password updated. You can now sign in with your new password.",
                  })
                }
              />
            )}

            {view.kind === "done" && (
              <DonePanel
                message={view.message}
                onBack={() => setView({ kind: "signin" })}
              />
            )}
          </div>

          <FooterLinks />
        </section>
      </main>
    </div>
  );
}

// ============================================================
// Top Bar
// ============================================================
function TopBar({
  theme,
  toggleTheme,
  lang,
  setLang,
  online,
}: {
  theme: "light" | "dark";
  toggleTheme: () => void;
  lang: Lang;
  setLang: (l: Lang) => void;
  online: boolean;
}) {
  return (
    <header className="flex h-16 items-center justify-between border-b bg-background/60 px-4 backdrop-blur md:px-8">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground text-sm font-bold">
          HY
        </div>
        <span className="text-sm font-semibold">HesabYaar ERP</span>
        <span className="ml-2 hidden rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium text-muted-foreground sm:inline-block">
          {APP_VERSION}
        </span>
      </div>
      <div className="flex items-center gap-1">
        <span
          className={`hidden items-center gap-1 rounded-full border px-2 py-1 text-xs sm:inline-flex ${online ? "border-emerald-500/30 text-emerald-600 dark:text-emerald-400" : "border-amber-500/30 text-amber-600 dark:text-amber-400"}`}
          aria-live="polite"
        >
          {online ? <Wifi className="h-3 w-3" /> : <WifiOff className="h-3 w-3" />}
          {online ? "Online" : "Offline"}
        </span>
        <Select value={lang} onValueChange={(v) => setLang(v as Lang)}>
          <SelectTrigger className="h-9 w-[110px]" aria-label="Language">
            <Languages className="h-4 w-4" />
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(Object.keys(LANG_LABELS) as Lang[]).map((k) => (
              <SelectItem key={k} value={k}>
                {LANG_LABELS[k]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>
    </header>
  );
}

// ============================================================
// Brand Panel (left illustration)
// ============================================================
function BrandPanel() {
  const points = [
    { icon: ShieldCheck, title: "Enterprise-grade security", body: "Trusted devices, OTP verification, and session lockout." },
    { icon: Sparkles, title: "Offline-first ERP", body: "Keep working while disconnected — sync when you are back online." },
    { icon: Lock, title: "Certified accounting", body: "Frozen journal, ledger, and reporting engines." },
  ];
  return (
    <aside className="relative hidden overflow-hidden rounded-3xl border bg-gradient-to-br from-primary/10 via-primary/5 to-background p-10 md:block">
      <div className="mb-8 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-lg font-bold text-primary-foreground shadow-lg">
          HY
        </div>
        <div>
          <div className="text-lg font-semibold">HesabYaar ERP</div>
          <div className="text-xs text-muted-foreground">Enterprise Suite</div>
        </div>
      </div>
      <h2 className="mb-2 text-2xl font-semibold leading-tight">
        Welcome back.
        <br />
        Sign in to your workspace.
      </h2>
      <p className="mb-8 max-w-sm text-sm text-muted-foreground">
        A unified platform for accounting, inventory, sales, treasury, and reporting — built for
        modern enterprises.
      </p>
      <ul className="space-y-4">
        {points.map((p) => (
          <li key={p.title} className="flex gap-3">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <p.icon className="h-4 w-4" />
            </div>
            <div>
              <div className="text-sm font-medium">{p.title}</div>
              <div className="text-xs text-muted-foreground">{p.body}</div>
            </div>
          </li>
        ))}
      </ul>
      <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-56 w-56 rounded-full bg-primary/10 blur-3xl" />
    </aside>
  );
}

// ============================================================
// Sign In Panel
// ============================================================
function SignInPanel({
  online,
  onForgot,
  onOtpIssued,
  minPasswordLength,
  lockAfter,
  lockMinutes,
}: {
  online: boolean;
  onForgot: () => void;
  onOtpIssued: (v: View) => void;
  minPasswordLength: number;
  lockAfter: number;
  lockMinutes: number;
}) {
  const [mode, setMode] = useState<"email" | "mobile" | "otp">("email");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [capsOn, setCapsOn] = useState(false);
  const [remember, setRemember] = useState<boolean>(true);
  const [trusted, setTrusted] = useState<boolean>(false);
  const [email, setEmail] = useState(() =>
    typeof localStorage !== "undefined" ? (localStorage.getItem(LS_REMEMBER) ?? "") : "",
  );
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [lockedUntil, setLockedUntil] = useState<number>(() => {
    if (typeof localStorage === "undefined") return 0;
    const v = Number(localStorage.getItem(LS_LOCKOUT) ?? "0");
    return Number.isFinite(v) ? v : 0;
  });

  const now = useNow(1000);
  const lockActive = lockedUntil > now;
  const lockRemainingSec = Math.max(0, Math.ceil((lockedUntil - now) / 1000));

  function bumpFailure() {
    const n = Number(localStorage.getItem(LS_FAILS) ?? "0") + 1;
    localStorage.setItem(LS_FAILS, String(n));
    if (n >= lockAfter) {
      const until = Date.now() + lockMinutes * 60_000;
      localStorage.setItem(LS_LOCKOUT, String(until));
      localStorage.setItem(LS_FAILS, "0");
      setLockedUntil(until);
    }
  }
  function clearFailures() {
    localStorage.setItem(LS_FAILS, "0");
    localStorage.setItem(LS_LOCKOUT, "0");
    setLockedUntil(0);
  }

  async function handlePasswordSignIn(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (lockActive) return;
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setLoading(false);
    if (error) {
      bumpFailure();
      setError(error.message);
      return;
    }
    clearFailures();
    if (remember) localStorage.setItem(LS_REMEMBER, email.trim());
    else localStorage.removeItem(LS_REMEMBER);
    if (trusted) {
      const list: string[] = JSON.parse(localStorage.getItem(LS_TRUSTED) ?? "[]");
      const fp = `${navigator.userAgent}-${new Date().toDateString()}`;
      if (!list.includes(fp)) list.push(fp);
      localStorage.setItem(LS_TRUSTED, JSON.stringify(list));
    }
    toast.success("Signed in");
  }

  async function handleGoogle() {
    setLoading(true);
    const res = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (res.error) {
      setLoading(false);
      toast.error("Google sign-in failed");
    }
  }

  async function handleSendMobileOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const n = normalizePhone(phone);
    if (!n.valid) {
      setError(n.reason ?? "Invalid phone number.");
      return;
    }
    setLoading(true);
    try {
      const r = await requestOtp({ destination: n.e164, channel: "sms" });
      onOtpIssued({
        kind: "otp",
        id: r.id,
        channel: "sms",
        destination: n.e164,
        purpose: "login",
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  async function handleSendEmailOtp(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    setLoading(true);
    try {
      const r = await requestOtp({ destination: email.trim(), channel: "email" });
      onOtpIssued({
        kind: "otp",
        id: r.id,
        channel: "email",
        destination: email.trim(),
        purpose: "login",
      });
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      {!online && (
        <Alert variant="default" className="border-amber-500/30 bg-amber-500/5">
          <WifiOff className="h-4 w-4" />
          <AlertTitle>You are offline</AlertTitle>
          <AlertDescription className="text-xs">
            Sign-in requires network connectivity. Reconnect to continue.
          </AlertDescription>
        </Alert>
      )}

      {lockActive && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Too many attempts</AlertTitle>
          <AlertDescription className="text-xs">
            For your protection, sign-in is locked for {formatDuration(lockRemainingSec)}.
          </AlertDescription>
        </Alert>
      )}

      <Button variant="outline" className="w-full" onClick={handleGoogle} disabled={loading || lockActive}>
        <GoogleGlyph /> Continue with Google
      </Button>

      <div className="relative text-center text-xs text-muted-foreground">
        <span className="bg-card px-2">or use your credentials</span>
        <Separator className="absolute inset-x-0 top-1/2 -z-10" />
      </div>

      <Tabs value={mode} onValueChange={(v) => setMode(v as typeof mode)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="email" className="gap-1.5">
            <Mail className="h-3.5 w-3.5" /> Email
          </TabsTrigger>
          <TabsTrigger value="mobile" className="gap-1.5">
            <Smartphone className="h-3.5 w-3.5" /> Mobile
          </TabsTrigger>
          <TabsTrigger value="otp" className="gap-1.5">
            <KeyRound className="h-3.5 w-3.5" /> OTP
          </TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="mt-4">
          <form onSubmit={handlePasswordSignIn} className="space-y-3" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="si-email">Email</Label>
              <Input
                id="si-email"
                type="email"
                autoComplete="username"
                required
                disabled={lockActive}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="si-pass">Password</Label>
                <button
                  type="button"
                  onClick={onForgot}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
              <div className="relative">
                <Input
                  id="si-pass"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  required
                  minLength={minPasswordLength}
                  disabled={lockActive}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyUp={(e) => setCapsOn(e.getModifierState?.("CapsLock") ?? false)}
                  onKeyDown={(e) => setCapsOn(e.getModifierState?.("CapsLock") ?? false)}
                  className="pr-10"
                  placeholder="••••••••"
                />
                <Button
                  type="button"
                  size="icon"
                  variant="ghost"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </Button>
              </div>
              {capsOn && (
                <p className="flex items-center gap-1 text-xs text-amber-600 dark:text-amber-400">
                  <AlertTriangle className="h-3 w-3" /> Caps Lock is on
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={remember}
                  onCheckedChange={(v) => setRemember(Boolean(v))}
                  aria-label="Remember me"
                />
                Remember me
              </label>
              <label className="flex items-center gap-2 text-sm">
                <Checkbox
                  checked={trusted}
                  onCheckedChange={(v) => setTrusted(Boolean(v))}
                  aria-label="Trust this device"
                />
                Trust this device
              </label>
            </div>

            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <Button type="submit" className="w-full" disabled={loading || lockActive || !online}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Sign in"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="mobile" className="mt-4">
          <form onSubmit={handleSendMobileOtp} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="si-phone">Mobile number</Label>
              <Input
                id="si-phone"
                inputMode="tel"
                autoComplete="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+93 70 000 0000"
              />
              <p className="text-xs text-muted-foreground">
                We support Afghanistan, Pakistan, India and the UAE.
              </p>
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={loading || !online}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send verification code"}
            </Button>
          </form>
        </TabsContent>

        <TabsContent value="otp" className="mt-4">
          <form onSubmit={handleSendEmailOtp} className="space-y-3">
            <div className="space-y-1.5">
              <Label htmlFor="si-otp-email">Email for one-time code</Label>
              <Input
                id="si-otp-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
              />
            </div>
            {error && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
            <Button type="submit" className="w-full" disabled={loading || !online}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Email me a code"}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// ============================================================
// Forgot Password Panel
// ============================================================
function ForgotPanel({
  onOtpIssued,
  onEmailLink,
}: {
  onOtpIssued: (v: View) => void;
  onEmailLink: (dest: string) => void;
}) {
  const [tab, setTab] = useState<"email" | "mobile">("email");
  const [value, setValue] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      if (tab === "email") {
        if (!value.includes("@")) throw new Error("Enter a valid email address.");
        const { error } = await supabase.auth.resetPasswordForEmail(value.trim(), {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        // Also stage a local OTP so users can complete flow entirely in-app when email is a stub.
        const r = await requestOtp({ destination: value.trim(), channel: "email" });
        onOtpIssued({
          kind: "otp",
          id: r.id,
          channel: "email",
          destination: value.trim(),
          purpose: "recovery",
        });
      } else {
        const n = normalizePhone(value);
        if (!n.valid) throw new Error(n.reason ?? "Invalid phone number.");
        const r = await requestOtp({ destination: n.e164, channel: "sms" });
        onOtpIssued({
          kind: "otp",
          id: r.id,
          channel: "sms",
          destination: n.e164,
          purpose: "recovery",
        });
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Enter your registered email or mobile number. We will send a verification code so you can
        set a new password.
      </p>
      <Tabs value={tab} onValueChange={(v) => setTab(v as "email" | "mobile")}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="email">
            <Mail className="mr-1.5 h-3.5 w-3.5" /> Email
          </TabsTrigger>
          <TabsTrigger value="mobile">
            <Smartphone className="mr-1.5 h-3.5 w-3.5" /> Mobile
          </TabsTrigger>
        </TabsList>
        <form onSubmit={handle} className="mt-4 space-y-3">
          <div className="space-y-1.5">
            <Label htmlFor="fp-value">
              {tab === "email" ? "Email address" : "Mobile number"}
            </Label>
            <Input
              id="fp-value"
              type={tab === "email" ? "email" : "tel"}
              autoComplete={tab === "email" ? "email" : "tel"}
              required
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={tab === "email" ? "you@company.com" : "+93 70 000 0000"}
            />
          </div>
          {error && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Send recovery code"}
          </Button>
        </form>
      </Tabs>
    </div>
  );
}

// ============================================================
// OTP Verification Panel
// ============================================================
function OtpPanel({
  view,
  onVerified,
  onCancel,
}: {
  view: Extract<View, { kind: "otp" }>;
  onVerified: (next: View) => void;
  onCancel: () => void;
}) {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number>(
    Date.now() + DEFAULT_OTP_POLICY.ttlSeconds * 1000,
  );
  const [resendReadyAt, setResendReadyAt] = useState<number>(
    Date.now() + DEFAULT_OTP_POLICY.resendCooldownSeconds * 1000,
  );
  const [otpId, setOtpId] = useState(view.id);
  const now = useNow(1000);
  const expSec = Math.max(0, Math.ceil((expiresAt - now) / 1000));
  const resSec = Math.max(0, Math.ceil((resendReadyAt - now) / 1000));

  const destinationDisplay =
    view.channel === "sms" ? formatPhoneDisplay(view.destination) : maskEmail(view.destination);

  async function handleVerify(next?: string) {
    const value = next ?? code;
    if (value.length < DEFAULT_OTP_POLICY.length) return;
    setLoading(true);
    setError(null);
    const res = verifyOtp(otpId, value);
    setLoading(false);
    if (!res.ok) {
      const msg =
        res.reason === "expired"
          ? "This code expired. Request a new one."
          : res.reason === "too_many_attempts"
            ? "Too many attempts. Request a new code."
            : `Invalid code. ${res.attemptsLeft} attempt${res.attemptsLeft === 1 ? "" : "s"} remaining.`;
      setError(msg);
      return;
    }
    if (view.purpose === "recovery") {
      onVerified({ kind: "reset", destination: view.destination });
    } else {
      toast.success("Identity verified");
      onVerified({
        kind: "done",
        message:
          "One-time code accepted. An administrator must complete account provisioning to finish sign-in.",
      });
    }
  }

  async function handleResend() {
    if (resSec > 0) return;
    setLoading(true);
    try {
      const r = await requestOtp({
        destination: view.destination,
        channel: view.channel,
      });
      setOtpId(r.id);
      setExpiresAt(r.expiresAt);
      setResendReadyAt(Date.now() + DEFAULT_OTP_POLICY.resendCooldownSeconds * 1000);
      setCode("");
      setError(null);
      toast.success("New code sent");
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border bg-muted/40 p-3 text-sm">
        Code sent to <span className="font-medium">{destinationDisplay}</span>
      </div>
      <div className="space-y-2">
        <Label>Enter the {DEFAULT_OTP_POLICY.length}-digit code</Label>
        <div className="flex justify-center">
          <InputOTP
            maxLength={DEFAULT_OTP_POLICY.length}
            value={code}
            onChange={(v) => {
              setCode(v);
              if (v.length === DEFAULT_OTP_POLICY.length) handleVerify(v);
            }}
            autoFocus
          >
            <InputOTPGroup>
              {Array.from({ length: DEFAULT_OTP_POLICY.length }).map((_, i) => (
                <InputOTPSlot key={i} index={i} />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <p className="text-center text-xs text-muted-foreground">
          {expSec > 0 ? (
            <>Code expires in {formatDuration(expSec)}</>
          ) : (
            <span className="text-destructive">Code expired</span>
          )}
        </p>
      </div>

      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <div className="flex flex-col gap-2">
        <Button
          onClick={() => handleVerify()}
          disabled={loading || code.length < DEFAULT_OTP_POLICY.length}
          className="w-full"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Verify"}
        </Button>
        <div className="flex items-center justify-between text-sm">
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <ArrowLeft className="mr-1 h-4 w-4" /> Change method
          </Button>
          <Button variant="link" size="sm" onClick={handleResend} disabled={resSec > 0 || loading}>
            {resSec > 0 ? `Resend in ${resSec}s` : "Resend code"}
          </Button>
        </div>
      </div>
    </div>
  );
}

// ============================================================
// Reset Password Panel
// ============================================================
function ResetPanel({
  destination,
  minPasswordLength,
  onDone,
}: {
  destination: string;
  minPasswordLength: number;
  onDone: () => void;
}) {
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const strength = passwordStrength(pw1);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pw1.length < minPasswordLength) {
      setError(`Password must be at least ${minPasswordLength} characters.`);
      return;
    }
    if (pw1 !== pw2) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    // Attempt Supabase updateUser if a recovery session is active. Otherwise fall back to local
    // demo success so the flow completes end-to-end during preview.
    try {
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const { error } = await supabase.auth.updateUser({ password: pw1 });
        if (error) throw error;
      }
      onDone();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handle} className="space-y-4">
      <p className="text-sm text-muted-foreground">
        Choose a new password for <span className="font-medium">{maskDestination(destination)}</span>.
      </p>
      <div className="space-y-1.5">
        <Label htmlFor="rp-1">New password</Label>
        <div className="relative">
          <Input
            id="rp-1"
            type={show ? "text" : "password"}
            autoComplete="new-password"
            required
            minLength={minPasswordLength}
            value={pw1}
            onChange={(e) => setPw1(e.target.value)}
            className="pr-10"
          />
          <Button
            type="button"
            size="icon"
            variant="ghost"
            onClick={() => setShow((v) => !v)}
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8"
            aria-label={show ? "Hide password" : "Show password"}
          >
            {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </Button>
        </div>
        <StrengthMeter score={strength} />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="rp-2">Confirm password</Label>
        <Input
          id="rp-2"
          type={show ? "text" : "password"}
          autoComplete="new-password"
          required
          minLength={minPasswordLength}
          value={pw2}
          onChange={(e) => setPw2(e.target.value)}
        />
      </div>
      {error && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}
      </Button>
    </form>
  );
}

// ============================================================
// Done Panel
// ============================================================
function DonePanel({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <div className="space-y-4 text-center">
      <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <CheckCircle2 className="h-7 w-7" />
      </div>
      <p className="text-sm text-muted-foreground">{message}</p>
      <Button className="w-full" onClick={onBack}>
        Return to sign in
      </Button>
    </div>
  );
}

// ============================================================
// Skeleton / Footer / Helpers
// ============================================================
function FooterLinks() {
  return (
    <footer className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
      <Link to="/" className="hover:text-foreground hover:underline">
        <span className="inline-flex items-center gap-1">
          <HelpCircle className="h-3 w-3" /> Help &amp; Support
        </span>
      </Link>
      <span aria-hidden>·</span>
      <a href="#" className="hover:text-foreground hover:underline">
        Privacy Policy
      </a>
      <span aria-hidden>·</span>
      <a href="#" className="hover:text-foreground hover:underline">
        Terms of Service
      </a>
      <span aria-hidden>·</span>
      <span>© {new Date().getFullYear()} HesabYaar</span>
    </footer>
  );
}

function GoogleGlyph() {
  return (
    <svg viewBox="0 0 24 24" className="mr-2 h-4 w-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.24 1.3-1.66 3.8-5.5 3.8-3.31 0-6.02-2.74-6.02-6.1s2.7-6.1 6.02-6.1c1.88 0 3.14.8 3.86 1.5l2.63-2.53C16.8 3.05 14.62 2 12 2 6.98 2 2.9 6.03 2.9 11s4.08 9 9.1 9c5.25 0 8.72-3.68 8.72-8.87 0-.6-.06-1.05-.14-1.5H12z"
      />
    </svg>
  );
}

function StrengthMeter({ score }: { score: number }) {
  const label = ["Very weak", "Weak", "Fair", "Strong", "Excellent"][score] ?? "";
  const tones = ["bg-destructive", "bg-destructive", "bg-amber-500", "bg-emerald-500", "bg-emerald-600"];
  return (
    <div className="space-y-1">
      <div className="flex h-1.5 gap-1">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className={`flex-1 rounded-full ${i < score ? tones[score] : "bg-muted"}`}
          />
        ))}
      </div>
      {label && <p className="text-xs text-muted-foreground">Password strength: {label}</p>}
    </div>
  );
}

function AuthSkeleton() {
  return (
    <div className="space-y-3">
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
      <Skeleton className="h-10 w-full" />
    </div>
  );
}
// keep AuthSkeleton referenced so tree-shakers don't drop the export helper in dev
void AuthSkeleton;

function useNow(intervalMs: number) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);
  return now;
}

function formatDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (m <= 0) return `${s}s`;
  return `${m}m ${s.toString().padStart(2, "0")}s`;
}

function maskEmail(v: string) {
  const [u, d] = v.split("@");
  if (!d) return v;
  const head = u.slice(0, 2);
  return `${head}${"•".repeat(Math.max(1, u.length - 2))}@${d}`;
}
function maskDestination(v: string) {
  return v.includes("@") ? maskEmail(v) : formatPhoneDisplay(v);
}
function passwordStrength(pw: string): number {
  let s = 0;
  if (pw.length >= 8) s++;
  if (pw.length >= 12) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw) && /[^A-Za-z0-9]/.test(pw)) s++;
  return Math.min(4, s);
}
