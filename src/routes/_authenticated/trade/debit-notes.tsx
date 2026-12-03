import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/trade/debit-notes")({
  component: () => <Outlet />,
});
