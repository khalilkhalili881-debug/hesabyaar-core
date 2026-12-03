import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/trade/sales-invoices")({
  component: () => <Outlet />,
});
