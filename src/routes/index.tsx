import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { firstSignInDestination, takeReturnPath } from "@/lib/auth/navigation";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Business Workspace | eKhata ERP" },
      { name: "description", content: "Open your eKhata business workspace for financial insights, invoices, expenses, and reports." },
      { property: "og:title", content: "Business Workspace | eKhata ERP" },
      { property: "og:description", content: "Your business finances and daily operations in one clear workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    // Installed offline launches retain the existing protected route's local-session behavior.
    if (!navigator.onLine) throw redirect({ to: "/dashboard" });
    const { data, error } = await supabase.auth.getUser();
    if (error || !data.user) throw redirect({ to: "/auth", search: { next: undefined } });
    const { data: memberships, error: companyError } = await supabase
      .from("user_company_roles").select("company_id").eq("user_id", data.user.id).limit(1);
    if (companyError) throw companyError;
    throw redirect({ href: firstSignInDestination(memberships?.length ?? 0, takeReturnPath()) });
  },
});
