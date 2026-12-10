import { Link, useNavigate } from "@tanstack/react-router";

import { type SignUpBody, signUpBody } from "@shared/routes/api/auth";
import { Field, Form } from "@web/form";

import { routes } from "@/core/routes";
import { useRequestEmailVerification } from "@/gen/api/hooks/useRequestEmailVerification";
import { useSignUp } from "@/gen/api/hooks/useSignUp";
import { m } from "@/gen/i18n/paraglide/messages";
import { useAppForm } from "@/modules/form/lib/app-form";

/** Creates an unverified account, asks for the verification code and goes on to the page that receives it. */
export function SignUpForm() {
	const navigate = useNavigate();
	const { mutateAsync: signUp } = useSignUp();
	const { mutateAsync: requestEmailVerification } = useRequestEmailVerification();

	const defaultValues: SignUpBody = { name: "", username: "", email: "", password: "" };

	const form = useAppForm({
		defaultValues,
		validators: { onChange: signUpBody, onSubmit: signUpBody },
		onSubmit: async ({ value }) => {
			const data = signUpBody.parse(value);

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
