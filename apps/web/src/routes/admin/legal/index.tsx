import { createFileRoute } from "@tanstack/react-router";

import { LegalAdminPage } from "@/modules/admin/legal/components/legal-admin-page";

export const Route = createFileRoute("/admin/legal/")({
	head: () => ({ meta: [{ title: "Documentos legais" }] }),
	component: LegalAdminPage,
});
