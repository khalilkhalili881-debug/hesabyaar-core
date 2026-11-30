import { pageHead } from "@/lib/branding/page-head";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertTriangle, CheckCircle2, Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { loadAuthSettings } from "@/lib/auth/settings";
import {
  ClientMountGuard,
  FullscreenLoadingFallback,
} from "@/components/system/ClientMountGuard";

export const Route = createFileRoute("/reset-password")({
  head: () => pageHead("Reset Password | eKhata", "Securely recover access to your eKhata workspace."),

  ssr: false,
  component: ResetPasswordRoute,
});

function ResetPasswordRoute() {
  return (
    <ClientMountGuard fallback={<FullscreenLoadingFallback label="Loading password reset…" />}>
      <ResetPasswordPage />
    </ClientMountGuard>
  );
}

function ResetPasswordPage() {
  const navigate = useNavigate();
  const settings = loadAuthSettings();
  const [ready, setReady] = useState(false);
  const [pw1, setPw1] = useState("");
  const [pw2, setPw2] = useState("");
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  useEffect(() => {
    const hash = window.location.hash || "";
    if (hash.includes("type=recovery")) {
      // supabase-js parses the hash automatically; wait for a session
    }
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY" || event === "SIGNED_IN") setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  async function handle(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (pw1.length < settings.policies.minPasswordLength) {
      setError(`Password must be at least ${settings.policies.minPasswordLength} characters.`);
      return;
    }
    if (pw1 !== pw2) {
      setError("Passwords do not match.");
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password: pw1 });
    setLoading(false);
    if (error) {
      setError(error.message);
      return;
    }
    setDone(true);
    toast.success("Password updated");
    setTimeout(() => navigate({ to: "/auth", search: { next: undefined }, replace: true }), 1200);
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-muted/30 p-4">
      <div className="w-full max-w-md rounded-lg border bg-card p-6 shadow-elevation-1 sm:p-8">
        <BrandLogo className="mb-6 h-8" />
        <div className="mb-6">
          <h1 className="text-lg font-semibold">Set a new password</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Complete the recovery flow to regain access to your account.
          </p>
        </div>

        {done ? (
          <div className="space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your password has been updated. Redirecting you to sign in…
            </p>
          </div>
        ) : !ready ? (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              This page must be opened from the recovery link in your email. Please request a new
              recovery email from the sign-in page.
            </AlertDescription>
          </Alert>
        ) : (
          <form onSubmit={handle} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="np1">New password</Label>
              <div className="relative">
                <Input
                  id="np1"
                  type={show ? "text" : "password"}
                  autoComplete="new-password"
                  required
                  minLength={settings.policies.minPasswordLength}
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
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="np2">Confirm password</Label>
              <Input
                id="np2"
                type={show ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={settings.policies.minPasswordLength}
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
        )}
      </div>
    </div>
  );
}
