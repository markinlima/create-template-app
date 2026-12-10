import { Link } from "@tanstack/react-router";
import { LayoutDashboardIcon } from "lucide-react";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { useAllowedAdminSections } from "@/modules/admin/layout/hooks/use-allowed-admin-sections";

const linkClassName =
	"text-muted-foreground hover:bg-muted hover:text-foreground flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors";
const activeClassName = "bg-primary/10 !text-primary";

/** The navigation of the panel: the overview and one link per feature the user may open. Vertical from `md`, a scrolling row below. */
export function AdminNav() {
	const sections = useAllowedAdminSections();

	return (
		<nav
			aria-label={m.admin_nav_label()}
			className="flex gap-1 overflow-x-auto p-2 md:w-60 md:shrink-0 md:flex-col md:overflow-visible md:p-4"
		>
			<Link to={routes.ADMIN_URL} activeOptions={{ exact: true }} className={linkClassName} activeProps={{ className: activeClassName }}>
				<LayoutDashboardIcon className="size-4" />
				{m.admin_nav_overview()}
			</Link>
			{sections.map(({ url, label, icon: Icon }) => (
				<Link key={url} to={url} className={linkClassName} activeProps={{ className: activeClassName }}>
					<Icon className="size-4" />
					{label}
				</Link>
			))}
		</nav>
	);
}
