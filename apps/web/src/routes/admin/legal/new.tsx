import { createFileRoute } from "@tanstack/react-router";

import { CreateLegalDocumentEditor } from "@/modules/admin/legal/components/create-legal-document-editor";

export const Route = createFileRoute("/admin/legal/new")({
	head: () => ({ meta: [{ title: "Novo documento" }] }),
	component: CreateLegalDocumentEditor,
});
