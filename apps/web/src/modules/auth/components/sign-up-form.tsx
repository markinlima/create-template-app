import { Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";

import { type SignUpBody, signUpBody } from "@shared/routes/api/auth";
import { Field, Form } from "@web/form";

import { routes } from "@/core/routes";
import { useRequestEmailVerification } from "@/gen/api/hooks/useRequestEmailVerification";
import { useSignUp } from "@/gen/api/hooks/useSignUp";
import { m } from "@/gen/i18n/paraglide/messages";
import { useAppForm } from "@/modules/form/lib/app-form";
import { LegalConsentCheckbox } from "@/modules/legal/components/legal-consent-checkbox";
import { useCurrentLegalDocuments } from "@/modules/legal/hooks/use-current-legal-documents";

/** Creates an unverified account, asks for the verification code and goes on to the page that receives it. */
export function SignUpForm() {
	const navigate = useNavigate();
	const { mutateAsync: signUp } = useSignUp();
	const { mutateAsync: requestEmailVerification } = useRequestEmailVerification();

	const { terms, privacy, hasDocuments } = useCurrentLegalDocuments();
	const [acceptedLegal, setAcceptedLegal] = useState(false);

	const defaultValues: SignUpBody = { name: "", username: "", email: "", password: "" };

	const form = useAppForm({
		defaultValues,
		validators: { onChange: signUpBody, onSubmit: signUpBody },
		onSubmit: async ({ value }) => {
			// ? Nothing to accept until both documents are published; from then on the box is required (the API checks it too).
			if (hasDocuments && !acceptedLegal) {
				throw new Error(m.legal_consent_required());
			}

			const data = signUpBody.parse({
				...value,
				legal: hasDocuments && terms && privacy ? { termsDocumentId: terms.id, privacyDocumentId: privacy.id } : undefined,
			});

			await signUp({ data });
			await requestEmailVerification({ data: { email: data.email } });
			await navigate({ to: routes.VERIFY_EMAIL_URL, search: { email: data.email } });
		},
	});

	return (
		<form.AppForm>
			<Form className="w-full space-y-6">
				<form.AppField name="name">
					{(field) => (
						<Field>
							<Field.label>{m.auth_name_label()}</Field.label>
							<field.TextField autoComplete="name" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="username">
					{(field) => (
						<Field>
							<Field.label>{m.auth_username_label()}</Field.label>
							<field.TextField autoComplete="username" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="email">
					{(field) => (
						<Field>
							<Field.label>{m.auth_email_label()}</Field.label>
							<field.TextField placeholder={m.auth_email_placeholder()} autoComplete="email" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="password">
					{(field) => (
						<Field>
							<Field.label>{m.auth_password_label()}</Field.label>
							<field.PasswordField autoComplete="new-password" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				{!!hasDocuments && <LegalConsentCheckbox checked={acceptedLegal} onCheckedChange={setAcceptedLegal} />}
				<Form.error />
				<Form.submitButton>{m.auth_create_account()}</Form.submitButton>
				<p className="text-muted-foreground text-center text-sm">
					{m.auth_have_account()}{" "}
					<Link to={routes.LOGIN_URL} className="text-foreground underline">
						{m.auth_sign_in()}
					</Link>
				</p>
			</Form>
		</form.AppForm>
	);
}
