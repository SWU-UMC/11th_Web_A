import { createFileRoute, Outlet } from "@tanstack/react-router";
import { requireAuth } from "@/utils/require-auth";

export const Route = createFileRoute("/(protected)/_authenticated")({
  beforeLoad: requireAuth,
  component: () => <Outlet />,
});
