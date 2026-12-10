import { Link } from "@tanstack/react-router";

import { Button } from "@web/ui/button";

import { m } from "@/gen/i18n/paraglide/messages";

export function PageMaintenance() {
	return (
		<section className="mx-auto flex h-svh w-[90%] flex-col items-center justify-center gap-5">
			<h1 className="text-2xl font-semibold">{m.status_maintenance_title()}</h1>
			<Link to="/">
				<Button size="lg" className="font-semibold">
					{m.common_back_home()}
				</Button>
			</Link>
		</section>
	);
}
