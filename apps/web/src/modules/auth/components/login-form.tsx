import { Link, useNavigate } from "@tanstack/react-router";

import { type SignInBody, signInBody } from "@shared/routes/api/auth";
import { Field, Form } from "@web/form";

import { routes } from "@/core/routes";
import { useSignIn } from "@/gen/api/hooks/useSignIn";
import { m } from "@/gen/i18n/paraglide/messages";
import { useAppForm } from "@/modules/form/lib/app-form";

interface LoginFormProps {
	redirectUrl?: string;
}

/** Signs in with an e-mail or a username and a password. An unverified e-mail goes on to the verification. */
export function LoginForm({ redirectUrl }: LoginFormProps) {
	const navigate = useNavigate();
	const { mutateAsync: signIn } = useSignIn();

	const defaultValues: SignInBody = { emailOrUsername: "", password: "" };

	const form = useAppForm({
		defaultValues,
		validators: { onChange: signInBody, onSubmit: signInBody },
		onSubmit: async ({ value }) => {
			const { user } = await signIn({ data: signInBody.parse(value) });

			if (!user.emailVerified) {
				await navigate({ to: routes.VERIFY_EMAIL_URL, search: { email: user.email } });
				return;
			}

			await navigate({ to: redirectUrl || routes.DEFAULT_AUTHENTICATED_URL });
		},
	});

	return (
		<form.AppForm>
			<Form className="w-full space-y-6">
				<form.AppField name="emailOrUsername">
					{(field) => (
						<Field>
							<Field.label>{m.auth_email_or_username_label()}</Field.label>
							<field.TextField placeholder={m.auth_email_placeholder()} autoComplete="username" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="password">
					{(field) => (
						<Field>
							<Field.label>{m.auth_password_label()}</Field.label>
							<field.PasswordField autoComplete="current-password" />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<Form.error />
				<Form.submitButton>{m.auth_sign_in()}</Form.submitButton>
				<p className="text-muted-foreground text-center text-sm">
					{m.auth_no_account()}{" "}
					<Link to={routes.SIGN_UP_URL} className="text-foreground underline">
						{m.auth_create_account()}
					</Link>
				</p>
			</Form>
		</form.AppForm>
	);
}
