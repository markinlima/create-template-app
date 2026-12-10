import { useNavigate } from "@tanstack/react-router";

import { verifyEmailBody } from "@shared/routes/api/auth";
import { Field, Form } from "@web/form";
import { toast } from "@web/toast";
import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { useRequestEmailVerification } from "@/gen/api/hooks/useRequestEmailVerification";
import { useVerifyEmail } from "@/gen/api/hooks/useVerifyEmail";
import { m } from "@/gen/i18n/paraglide/messages";
import { useAppForm } from "@/modules/form/lib/app-form";

interface VerifyEmailFormProps {
	email: string;
}

const otpSchema = verifyEmailBody.pick({ otp: true });

/** Receives the 6-digit code sent to the e-mail, and lets the user ask for another one. */
export function VerifyEmailForm({ email }: VerifyEmailFormProps) {
	const navigate = useNavigate();
	const { mutateAsync: verifyEmail } = useVerifyEmail();
	const { mutateAsync: requestEmailVerification, isPending: isResending } = useRequestEmailVerification();

	const form = useAppForm({
		defaultValues: { otp: "" },
		validators: { onSubmit: otpSchema },
		onSubmit: async ({ value }) => {
			await verifyEmail({ data: { email, otp: otpSchema.parse(value).otp } });

			toast.success({ title: m.auth_email_verified_title(), description: m.auth_email_verified_description() });
			// NOTE: the private area sends a signed-out user to the login, and lets a signed-in one in
			await navigate({ to: routes.DEFAULT_AUTHENTICATED_URL });
		},
	});

	async function resend() {
		await requestEmailVerification({ data: { email } });
		toast.success({ title: m.auth_code_sent_title(), description: m.auth_code_sent_description({ email }) });
	}

	return (
		<form.AppForm>
			<Form className="w-full space-y-6">
				<form.AppField name="otp">
					{(field) => (
						<Field>
							<Field.label>{m.auth_otp_label()}</Field.label>
							<field.ConfirmCodeField autoComplete="one-time-code" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<Form.error />
				<Form.submitButton>{m.auth_verify()}</Form.submitButton>
				<Button type="button" variant="ghost" className="w-full" disabled={isResending} onClick={resend}>
					{m.auth_resend_code()}
				</Button>
			</Form>
		</form.AppForm>
	);
}
