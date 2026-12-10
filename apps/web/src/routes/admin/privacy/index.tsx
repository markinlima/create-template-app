import { createFileRoute } from "@tanstack/react-router";

import { PrivacyAdminPage } from "@/modules/admin/privacy/components/privacy-admin-page";

export const Route = createFileRoute("/admin/privacy/")({
	head: () => ({ meta: [{ title: "Privacidade" }] }),
	component: PrivacyAdminPage,
});
