import { Field, Form } from "@web/form";

import { useDeleteAccount } from "@/gen/api/hooks/useDeleteAccount";
import { m } from "@/gen/i18n/paraglide/messages";
import { deleteAccountFormSchema } from "@/modules/admin/account/schemas/delete-account-form-schema";
import { useAppForm } from "@/modules/form/lib/app-form";

/** Confirms the deletion with the e-mailed code. On success the API ends every session; the account waits out the grace period and signing in again cancels it. */
export function DeleteAccountForm() {
	const { mutateAsync: deleteAccount } = useDeleteAccount();

	const form = useAppForm({
		defaultValues: { otp: "", reason: "" },
		validators: { onChange: deleteAccountFormSchema, onSubmit: deleteAccountFormSchema },
		onSubmit: async ({ value }) => {
			await deleteAccount({ data: { otp: value.otp, reason: value.reason || undefined } });
		},
	});

	return (
		<form.AppForm>
			<Form className="space-y-4">
				<form.AppField name="otp">
					{(field) => (
						<Field>
							<Field.label>{m.admin_account_otp_label()}</Field.label>
							<field.TextField placeholder="000000" inputMode="numeric" autoComplete="one-time-code" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="reason">
					{(field) => (
						<Field>
							<Field.label>{m.admin_account_reason_label()}</Field.label>
							<field.TextareaField rows={3} />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<Form.error />
				<Form.submitButton raised variant="destructive">
					{m.admin_account_delete_button()}
				</Form.submitButton>
			</Form>
		</form.AppForm>
	);
}
