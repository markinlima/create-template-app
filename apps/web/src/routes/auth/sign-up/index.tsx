import { createFileRoute } from "@tanstack/react-router";

import { m } from "@/gen/i18n/paraglide/messages";
import { SignUpForm } from "@/modules/auth/components/sign-up-form";

export const Route = createFileRoute("/auth/sign-up/")({
	head: () => ({ meta: [{ title: m.auth_create_account() }] }),
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold">{m.auth_create_account()}</h1>
			<SignUpForm />
		</div>
	);
}
