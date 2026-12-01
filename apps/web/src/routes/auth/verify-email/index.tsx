import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { VerifyEmailForm } from "@/modules/auth/components/verify-email-form";

export const Route = createFileRoute("/auth/verify-email/")({
	head: () => ({ meta: [{ title: "Verificar e-mail" }] }),
	validateSearch: z.object({ email: z.email() }),
	component: RouteComponent,
});

function RouteComponent() {
	const { email } = Route.useSearch();

	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold">Verifique seu e-mail</h1>
			<p className="text-muted-foreground text-sm">Enviamos um código de 6 dígitos para {email}.</p>
			<VerifyEmailForm email={email} />
		</div>
	);
}
