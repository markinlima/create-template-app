import { createFileRoute, Link } from "@tanstack/react-router";

import { toast } from "@web/toast";
import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";

export const Route = createFileRoute("/_landing-pages/")({
	head: () => ({ meta: [{ title: m.landing_home_head() }] }),
	component: RouteComponent,
});

// FIXME: Placeholder page. Replace it with the real home page.
function RouteComponent() {
	return (
		<section className="page-container items-center py-16 text-center">
			<h1 className="text-4xl font-bold">Template App</h1>
			<p className="text-muted-foreground">{m.landing_home_text()}</p>
			<div className="flex flex-wrap justify-center gap-2">
				<Link to={routes.DEFAULT_AUTHENTICATED_URL}>
					<Button>{m.landing_home_private_area()}</Button>
				</Link>
				<Button
					variant="outline"
					onClick={() => toast.success({ title: m.landing_home_toast_title(), description: m.landing_home_toast_description() })}
				>
					{m.landing_home_toast_button()}
				</Button>
			</div>
		</section>
	);
}
