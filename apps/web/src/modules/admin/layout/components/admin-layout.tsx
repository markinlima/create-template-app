import { Link, Navigate, Outlet } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";

import { useAbility } from "@web/authorization";
import { Badge } from "@web/ui/badge";

import { AppLogo } from "@/components/brand/app-logo";
import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { AdminNav } from "@/modules/admin/layout/components/admin-nav";
import { useAllowedAdminSections } from "@/modules/admin/layout/hooks/use-allowed-admin-sections";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";

/**
 * EXAMPLE: the shell of the panel. A real project usually keeps its panel in a separate app; this one lives here so every feature of the
 * template has a screen to try it. A user with no permission over any feature goes back to the app.
 */
export function AdminLayout() {
	const sections = useAllowedAdminSections();
	const ability = useAbility();
	const canManage = sections.some(({ permission }) => !!permission) || ability.can("manage", "all");

	if (!canManage) {
		return <Navigate to={routes.DEFAULT_AUTHENTICATED_URL} />;
	}

	return (
		<div className="flex size-full flex-col">
			<header className="h-header-height flex w-full items-center justify-between border-b px-4">
				<div className="flex items-center gap-3">
					<Link to={routes.ADMIN_URL}>
						<AppLogo>
							<AppLogo.logo />
							<AppLogo.title />
						</AppLogo>
					</Link>
					<Badge>{m.admin_panel_title()}</Badge>
				</div>
				<div className="flex items-center gap-4">
					<Link
						to={routes.DEFAULT_AUTHENTICATED_URL}
						className="text-muted-foreground hover:text-foreground flex items-center gap-1 text-sm"
					>
						<ArrowLeftIcon className="size-4" />
						{m.admin_back_to_app()}
					</Link>
					<SignOutButton />
				</div>
			</header>
			<div className="flex min-h-0 flex-1 flex-col md:flex-row">
				<AdminNav />
				<main className="h-svh-no-header min-w-0 flex-1 overflow-y-auto p-4 md:p-8">
					<Outlet />
				</main>
			</div>
		</div>
	);
}
