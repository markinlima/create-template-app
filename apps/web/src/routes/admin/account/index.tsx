import { createFileRoute } from "@tanstack/react-router";

import { AccountAdminPage } from "@/modules/admin/account/components/account-admin-page";

export const Route = createFileRoute("/admin/account/")({
	head: () => ({ meta: [{ title: "Conta" }] }),
	component: AccountAdminPage,
});
