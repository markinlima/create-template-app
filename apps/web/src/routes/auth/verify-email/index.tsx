import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { m } from "@/gen/i18n/paraglide/messages";
import { VerifyEmailForm } from "@/modules/auth/components/verify-email-form";

export const Route = createFileRoute("/auth/verify-email/")({
	head: () => ({ meta: [{ title: m.auth_verify_email_head() }] }),
	validateSearch: z.object({ email: z.email() }),
	component: RouteComponent,
});

function RouteComponent() {
	const { email } = Route.useSearch();

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold">{m.auth_verify_email_title()}</h1>
			<p className="text-muted-foreground text-sm">{m.auth_verify_email_text({ email })}</p>
			<VerifyEmailForm email={email} />
		</div>
	);
}
