import { createFileRoute } from "@tanstack/react-router";

import { Can, subject } from "@web/authorization";

import { m } from "@/gen/i18n/paraglide/messages";
import { useActiveSession } from "@/modules/auth/hooks/use-active-session";

export const Route = createFileRoute("/app/")({
	head: () => ({ meta: [{ title: m.landing_home_head() }] }),
	component: RouteComponent,
});

// FIXME: Placeholder page of the private area.
function RouteComponent() {
	const { user } = useActiveSession();

	return (
		<section className="page-container">
			<h1 className="text-3xl font-bold">{m.app_home_title()}</h1>
			<p className="text-muted-foreground">{m.app_home_signed_in_as({ name: user.name })}</p>
			{/* EXAMPLE: permission-based UI always goes through <Can>; remove with the example roles */}
			<Can I="update" this={subject("ExamplePost", { authorId: user.id })}>
				<p>{m.app_home_can_edit()}</p>
			</Can>
		</section>
	);
}
