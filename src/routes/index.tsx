import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Business Workspace | HesabYaar ERP" },
      { name: "description", content: "Open your HesabYaar business workspace for financial insights, invoices, expenses, and reports." },
      { property: "og:title", content: "Business Workspace | HesabYaar ERP" },
      { property: "og:description", content: "Your business finances and daily operations in one clear workspace." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: () => {
    throw redirect({ to: "/dashboard" });
  },
});
