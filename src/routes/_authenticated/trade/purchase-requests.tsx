import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/trade/purchase-requests")({
  component: () => <Outlet />,
});
