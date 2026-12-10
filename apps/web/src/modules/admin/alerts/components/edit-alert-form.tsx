import { Form } from "@web/form";
import { Dialog } from "@web/ui/dialog";

import { useUpdateAlert } from "@/gen/api/hooks/useUpdateAlert";
import { m } from "@/gen/i18n/paraglide/messages";
import { AlertFields } from "@/modules/admin/alerts/components/alert-fields";
import { alertFormSchema } from "@/modules/admin/alerts/schemas/alert-form-schema";
import type { AlertValues } from "@/modules/admin/alerts/types/alert-values";
import { toAlertBody } from "@/modules/admin/alerts/utils/to-alert-body";
import { useAppForm } from "@/modules/form/lib/app-form";
import { toIsoFromLocalInput } from "@/utils/to-iso-from-local-input";

interface EditAlertFormProps {
	id: string;
	initialValues: AlertValues;
	onDone: () => void;
}

/** Edits the draft of an alert. A published alert only has its end changed, by `EndAlertButton`. */
export function EditAlertForm({ id, initialValues, onDone }: EditAlertFormProps) {
	const { mutateAsync: update } = useUpdateAlert();

	const form = useAppForm({
		defaultValues: initialValues,
		validators: { onChange: alertFormSchema, onSubmit: alertFormSchema },
		onSubmit: async ({ value }) => {
			const { locale, content, endsAt } = toAlertBody(value);

			// NOTE: null clears the start, so an alert whose start was emptied goes back to starting when published
			await update({ id, data: { locale, content, startsAt: toIsoFromLocalInput(value.startsAt) ?? null, endsAt } });
			onDone();
		},
	});

	return (
		<form.AppForm>
			<Form className="space-y-4">
				<AlertFields form={form} />
				<Form.error />
				<Dialog.footer>
					<Form.submitButton raised>{m.admin_alerts_save_draft()}</Form.submitButton>
				</Dialog.footer>
			</Form>
		</form.AppForm>
	);
}
