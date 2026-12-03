import { createFileRoute, Outlet } from "@tanstack/react-router";

export const Route = createFileRoute("/_authenticated/trade/credit-notes")({
  component: () => <Outlet />,
});
