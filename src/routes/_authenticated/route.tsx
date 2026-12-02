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
    // getSession reads the stored session locally: fast on every navigation
    // (slow iPhone networks left the page blank while getUser waited) and
    // available offline. Server functions still verify the token.
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    if (!user) throw redirect({ to: "/auth", search: { next: undefined } });
    return { user };
  },
  component: AuthenticatedLayout,
  pendingComponent: () => <FullscreenLoadingFallback label="Loading workspace…" />,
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
