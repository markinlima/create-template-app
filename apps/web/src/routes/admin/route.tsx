import { createFileRoute, redirect } from "@tanstack/react-router";

import { AbilityProvider } from "@web/authorization";
import { NO_INDEX } from "@web/seo";

import { routes } from "@/core/routes";
import { AdminLayout } from "@/modules/admin/layout/components/admin-layout";
import { useActiveSession } from "@/modules/auth/hooks/use-active-session";
import { getSession } from "@/modules/auth/utils/get-session";

export const Route = createFileRoute("/admin")({
	head: () => ({ meta: [{ title: "Painel" }, { name: "robots", content: NO_INDEX }] }),
	component: RouteComponent,
	beforeLoad: async ({ location, context }) => {
		const session = await getSession(context.queryClient);

		if (!session) {
			throw redirect({ to: routes.LOGIN_URL, search: { redirect: location.pathname } });
		}

		if (!session.user.emailVerified) {
			throw redirect({ to: routes.VERIFY_EMAIL_URL, search: { email: session.user.email } });
		}

		return { session };
	},
});

function RouteComponent() {
	const { user } = useActiveSession();

	return (
		<AbilityProvider user={user}>
			<AdminLayout />
		</AbilityProvider>
	);
}
