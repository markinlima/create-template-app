import { createFileRoute } from "@tanstack/react-router";

import { SignUpForm } from "@/modules/auth/components/sign-up-form";

export const Route = createFileRoute("/auth/sign-up/")({
	head: () => ({ meta: [{ title: "Criar conta" }] }),
	component: RouteComponent,
});

function RouteComponent() {
	return (
		<div className="space-y-6">
			<h1 className="text-2xl font-bold">Criar conta</h1>
			<SignUpForm />
		</div>
	);
}
