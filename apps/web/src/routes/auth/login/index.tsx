import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { m } from "@/gen/i18n/paraglide/messages";
import { LoginForm } from "@/modules/auth/components/login-form";

export const Route = createFileRoute("/auth/login/")({
	head: () => ({ meta: [{ title: m.auth_sign_in() }] }),
	validateSearch: z.object({ redirect: z.string().optional() }),
	component: RouteComponent,
});

function RouteComponent() {
	const { redirect } = Route.useSearch();

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold">{m.auth_sign_in()}</h1>
			<LoginForm redirectUrl={redirect} />
		</div>
	);
}
