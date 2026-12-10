import { Field, Form } from "@web/form";
import { Dialog } from "@web/ui/dialog";

import { usePublishLegalDocument } from "@/gen/api/hooks/usePublishLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { publishLegalDocumentFormSchema } from "@/modules/admin/legal/schemas/publish-legal-document-form-schema";
import { useAppForm } from "@/modules/form/lib/app-form";
import { toIsoFromLocalInput } from "@/utils/to-iso-from-local-input";

interface PublishLegalDocumentFormProps {
	id: string;
	onDone: () => void;
}

/** Publishes a draft: it gets the next version and a date it takes effect. */
export function PublishLegalDocumentForm({ id, onDone }: PublishLegalDocumentFormProps) {
	const { mutateAsync: publish } = usePublishLegalDocument();

	const form = useAppForm({
		defaultValues: { effectiveAt: "" },
		validators: { onSubmit: publishLegalDocumentFormSchema },
		onSubmit: async ({ value }) => {
			await publish({ id, data: { effectiveAt: toIsoFromLocalInput(value.effectiveAt) } });
			onDone();
		},
	});

	return (
		<form.AppForm>
			<Form className="space-y-4">
				<form.AppField name="effectiveAt">
					{(field) => (
						<Field>
							<Field.label>{m.admin_legal_effective_label()}</Field.label>
							<field.TextField type="datetime-local" />
							<Field.description>{m.admin_legal_effective_hint()}</Field.description>
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<Form.error />
				<Dialog.footer>
					<Form.submitButton raised>{m.admin_legal_publish()}</Form.submitButton>
				</Dialog.footer>
			</Form>
		</form.AppForm>
	);
}
