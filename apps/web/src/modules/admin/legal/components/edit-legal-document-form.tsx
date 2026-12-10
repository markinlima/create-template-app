import { useNavigate } from "@tanstack/react-router";
import { FilePenLineIcon } from "lucide-react";

import { updateLegalDocumentBody } from "@shared/routes/api/legal";

import { routes } from "@/core/routes";
import { useUpdateLegalDocument } from "@/gen/api/hooks/useUpdateLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { LegalEditorFields } from "@/modules/admin/legal/components/editor/legal-editor-fields";
import { LegalEditorShell } from "@/modules/admin/legal/components/editor/legal-editor-shell";
import { legalDocumentFormSchema } from "@/modules/admin/legal/schemas/legal-document-form-schema";
import type { LegalDocumentValues } from "@/modules/admin/legal/types/legal-document-values";
import { useAppForm } from "@/modules/form/lib/app-form";

interface EditLegalDocumentFormProps {
	id: string;
	initialValues: LegalDocumentValues;
}

/** Edits a draft of a legal document. A published version can't be edited: the API refuses it. */
export function EditLegalDocumentForm({ id, initialValues }: EditLegalDocumentFormProps) {
	const navigate = useNavigate();
	const { mutateAsync: update } = useUpdateLegalDocument();

	const form = useAppForm({
		defaultValues: initialValues,
		validators: { onChange: legalDocumentFormSchema, onSubmit: legalDocumentFormSchema },
		onSubmit: async ({ value }) => {
			const { title, content, requiresAcceptance } = updateLegalDocumentBody.parse(value);

			await update({ id, data: { title, content, requiresAcceptance } });
			await navigate({ to: routes.ADMIN_LEGAL_URL });
		},
	});

	return (
		<form.AppForm>
			<LegalEditorShell
				title={m.admin_legal_edit_draft()}
				icon={FilePenLineIcon}
				badge={m.admin_legal_draft()}
				submitLabel={m.admin_legal_save_draft()}
			>
				<LegalEditorFields form={form} isKindLocked />
			</LegalEditorShell>
		</form.AppForm>
	);
}
