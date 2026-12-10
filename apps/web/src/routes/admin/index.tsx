import { createFileRoute } from "@tanstack/react-router";

import { AdminOverview } from "@/modules/admin/layout/components/admin-overview";

export const Route = createFileRoute("/admin/")({
	component: AdminOverview,
});
