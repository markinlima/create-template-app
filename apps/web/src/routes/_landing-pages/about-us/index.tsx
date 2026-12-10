import { createFileRoute } from "@tanstack/react-router";

import { m } from "@/gen/i18n/paraglide/messages";

export const Route = createFileRoute("/_landing-pages/about-us/")({
	head: () => ({ meta: [{ title: m.landing_about_title() }] }),
	component: RouteComponent,
});

// FIXME: Placeholder page, an example of a static page inside the landing layout.
function RouteComponent() {
	return (
		<section className="page-container">
			<h1 className="text-3xl font-bold">{m.landing_about_title()}</h1>
			<p className="text-muted-foreground">{m.landing_about_text()}</p>
		</section>
	);
}
