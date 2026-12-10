import { Form } from "@web/form";
import { Dialog } from "@web/ui/dialog";

import { useCreateAlert } from "@/gen/api/hooks/useCreateAlert";
import { m } from "@/gen/i18n/paraglide/messages";
import { AlertFields } from "@/modules/admin/alerts/components/alert-fields";
import { alertFormSchema } from "@/modules/admin/alerts/schemas/alert-form-schema";
import { getDefaultAlertValues } from "@/modules/admin/alerts/utils/get-default-alert-values";
import { toAlertBody } from "@/modules/admin/alerts/utils/to-alert-body";
import { useAppForm } from "@/modules/form/lib/app-form";

interface CreateAlertFormProps {
	onDone: () => void;
}

/** Creates the draft of an alert. */
export function CreateAlertForm({ onDone }: CreateAlertFormProps) {
	const { mutateAsync: create } = useCreateAlert();

	const form = useAppForm({
		defaultValues: getDefaultAlertValues(),
		validators: { onChange: alertFormSchema, onSubmit: alertFormSchema },
		onSubmit: async ({ value }) => {
			await create({ data: toAlertBody(value) });
			onDone();
		},
	});

	return (
		<form.AppForm>
			<Form className="space-y-4">
				<AlertFields form={form} />
				<Form.error />
				<Dialog.footer>
					<Form.submitButton raised>{m.admin_alerts_create_draft()}</Form.submitButton>
				</Dialog.footer>
			</Form>
		</form.AppForm>
	);
}
