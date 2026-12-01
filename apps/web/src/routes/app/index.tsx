import { createFileRoute } from "@tanstack/react-router";

import { Can, subject } from "@web/authorization";

import { useActiveSession } from "@/modules/auth/hooks/use-active-session";

export const Route = createFileRoute("/app/")({
	head: () => ({ meta: [{ title: "Início" }] }),
	component: RouteComponent,
});

// FIXME: Placeholder page of the private area.
function RouteComponent() {
	const { user } = useActiveSession();

	return (
		<section className="page-container">
			<h1 className="text-3xl font-bold">Área logada</h1>
			<p className="text-muted-foreground">Você está logado como {user.name}.</p>
			{/* EXAMPLE: permission-based UI always goes through <Can>; remove with the example roles */}
			<Can I="update" this={subject("ExamplePost", { authorId: user.id })}>
				<p>Você pode editar este post de exemplo.</p>
			</Can>
		</section>
	);
}
