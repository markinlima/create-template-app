import { Link } from "@tanstack/react-router";

import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { useGetManagedLegalDocument } from "@/gen/api/hooks/useGetManagedLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { EditLegalDocumentForm } from "@/modules/admin/legal/components/edit-legal-document-form";

interface EditLegalDocumentEditorProps {
	id: string;
}

/** The page that edits a draft. The text is read from the API, because the list only has summaries. */
export function EditLegalDocumentEditor({ id }: EditLegalDocumentEditorProps) {
	const { data, isPending } = useGetManagedLegalDocument({ id }, { query: { refetchOnMount: "always" } });

	if (isPending) {
		return (
			<p role="status" className="text-muted-foreground p-8 text-sm">
				{m.admin_legal_loading_text()}
			</p>
		);
	}

	if (data?.document.status !== "draft") {
		return (
			<div className="flex flex-col items-start gap-4 p-8">
				<p>{m.admin_legal_only_draft()}</p>
				<Button raised render={<Link to={routes.ADMIN_LEGAL_URL} />}>
					{m.admin_legal_back_to_documents()}
				</Button>
			</div>
		);
	}

	return <EditLegalDocumentForm key={data.document.id} id={id} initialValues={data.document} />;
}
