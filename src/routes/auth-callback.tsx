import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { pageHead } from "@/lib/branding/page-head";
import { BrandLogo } from "@/components/ui/brand-logo";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/auth-callback")({
  ssr: false,
  head: () => pageHead("Completing sign-in | eKhata", "Securely return to your eKhata company after Google sign-in."),
  component: AuthCallback,
});

function AuthCallback() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancelled = false;
    // getUser awaits the client's URL-token initialization and revalidates with Auth.
    void supabase.auth.getUser().then(({ data, error }) => {
      if (cancelled) return;
      if (error || !data.user) {
        setError(error?.message ?? "Sign-in did not complete. Please try again.");
        return;
      }
      void navigate({ to: "/", replace: true });
    }).catch(() => { if (!cancelled) setError("Could not complete sign-in. Check your connection and try again."); });
    return () => { cancelled = true; };
  }, [navigate]);
  return <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 text-center">
    <BrandLogo className="h-10" />
    <p role={error ? "alert" : "status"}>{error ?? "Completing sign-in…"}</p>
    {error && <Button asChild variant="outline"><Link to="/auth" search={{ next: undefined }}>Back to sign in</Link></Button>}
  </main>;
}