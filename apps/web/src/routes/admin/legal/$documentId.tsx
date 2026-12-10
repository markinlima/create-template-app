import { createFileRoute } from "@tanstack/react-router";
import z from "zod";

import { EditLegalDocumentEditor } from "@/modules/admin/legal/components/edit-legal-document-editor";

const params = z.object({ documentId: z.uuid() });

export const Route = createFileRoute("/admin/legal/$documentId")({
	params: { parse: (raw) => params.parse(raw) },
	head: () => ({ meta: [{ title: "Editar documento" }] }),
	component: EditorPage,
});

function EditorPage() {
	const { documentId } = Route.useParams();

	return <EditLegalDocumentEditor id={documentId} />;
}
