import { Link } from "@tanstack/react-router";
import { LayoutDashboardIcon } from "lucide-react";

import { Card } from "@web/ui/card";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { m } from "@/gen/i18n/paraglide/messages";
import { AdminPage } from "@/modules/admin/layout/components/admin-page";
import { useAllowedAdminSections } from "@/modules/admin/layout/hooks/use-allowed-admin-sections";

/** The first page of the panel: a card for each feature the user may open. */
export function AdminOverview() {
	const sections = useAllowedAdminSections();

	return (
		<AdminPage title={m.admin_panel_title()} description={m.admin_panel_description()} icon={LayoutDashboardIcon}>
			<div className="grid gap-4 sm:grid-cols-2">
				{sections.map(({ url, label, description, icon: Icon }) => (
					<Link key={url} to={url} className="group rounded-xl focus-visible:outline-none">
						<Card className="group-hover:border-primary/50 group-focus-visible:ring-ring/50 h-full gap-3 p-5 transition-colors group-focus-visible:ring-3">
							<RoundedIcon>
								<Icon />
							</RoundedIcon>
							<h2 className="font-bold">{label}</h2>
							<p className="text-muted-foreground text-sm">{description}</p>
						</Card>
					</Link>
				))}
			</div>
		</AdminPage>
	);
}
