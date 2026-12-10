import { createFileRoute } from "@tanstack/react-router";

import { AlertsAdminPage } from "@/modules/admin/alerts/components/alerts-admin-page";

export const Route = createFileRoute("/admin/alerts/")({
	head: () => ({ meta: [{ title: "Alertas" }] }),
	component: AlertsAdminPage,
});
