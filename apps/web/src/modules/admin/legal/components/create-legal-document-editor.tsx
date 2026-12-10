import { useNavigate } from "@tanstack/react-router";
import { FilePlus2Icon } from "lucide-react";

import { createLegalDocumentBody } from "@shared/routes/api/legal";

import { routes } from "@/core/routes";
import { useCreateLegalDocument } from "@/gen/api/hooks/useCreateLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { LegalEditorFields } from "@/modules/admin/legal/components/editor/legal-editor-fields";
import { LegalEditorShell } from "@/modules/admin/legal/components/editor/legal-editor-shell";
import { emptyLegalDocumentValues } from "@/modules/admin/legal/constants/empty-legal-document-values";
import { legalDocumentFormSchema } from "@/modules/admin/legal/schemas/legal-document-form-schema";
import { useAppForm } from "@/modules/form/lib/app-form";

/** The page that creates the draft of a legal document. */
export function CreateLegalDocumentEditor() {
	const navigate = useNavigate();
	const { mutateAsync: create } = useCreateLegalDocument();

	const form = useAppForm({
		defaultValues: emptyLegalDocumentValues,
		validators: { onChange: legalDocumentFormSchema, onSubmit: legalDocumentFormSchema },
		onSubmit: async ({ value }) => {
			await create({ data: createLegalDocumentBody.parse(value) });
			await navigate({ to: routes.ADMIN_LEGAL_URL });
		},
	});

	return (
		<form.AppForm>
			<LegalEditorShell
				title={m.admin_legal_new()}
				icon={FilePlus2Icon}
				badge={m.admin_legal_draft()}
				submitLabel={m.admin_legal_create_draft()}
			>
				<LegalEditorFields form={form} />
			</LegalEditorShell>
		</form.AppForm>
	);
}
