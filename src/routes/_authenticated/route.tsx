import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { Suspense } from "react";
import { supabase } from "@/integrations/supabase/client";
import { AppShell } from "@/components/app-shell/AppShell";
import {
  ClientMountGuard,
  FullscreenLoadingFallback,
  RouteLoadingFallback,
} from "@/components/system/ClientMountGuard";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async () => {
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth", search: { next: undefined } });
    return { user: data.user };
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  return (
    <ClientMountGuard fallback={<FullscreenLoadingFallback label="Loading workspace…" />}>
      <AppShell>
        <Suspense fallback={<RouteLoadingFallback />}>
          <Outlet />
        </Suspense>
      </AppShell>
    </ClientMountGuard>
  );
}
