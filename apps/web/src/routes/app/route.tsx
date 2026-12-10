import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { AlertCenter } from "@web/alert";
import { AbilityProvider } from "@web/authorization";
import { NO_INDEX } from "@web/seo";

import { alerts } from "@/core/alerts";
import { routes } from "@/core/routes";
import { AppHeader } from "@/layout/header/app-header";
import { useActiveSession } from "@/modules/auth/hooks/use-active-session";
import { getSession } from "@/modules/auth/utils/get-session";
import { LegalPromptController } from "@/modules/legal/components/legal-prompt-controller";
import { PrivacySync } from "@/modules/privacy/components/privacy-sync";

export const Route = createFileRoute("/app")({
	// ? The whole private area stays out of the search engines; the pages below only name themselves.
	head: () => ({ meta: [{ name: "robots", content: NO_INDEX }] }),
	component: RouteComponent,
	beforeLoad: async ({ location, context }) => {
		const session = await getSession(context.queryClient);

		if (!session) {
			throw redirect({ to: routes.LOGIN_URL, search: { redirect: location.pathname } });
		}

		if (!session.user.emailVerified) {
			throw redirect({ to: routes.VERIFY_EMAIL_URL, search: { email: session.user.email } });
		}

		// ? The time to accept the legal documents ran out: a page of its own, and back here after accepting. Before that, a prompt asks.
		if (session.legal.enforced) {
			throw redirect({ to: routes.LEGAL_ACCEPT_URL });
		}

		return { session };
	},
});

function RouteComponent() {
	const { user } = useActiveSession();

	return (
		<AbilityProvider user={user}>
			<div className="flex size-full flex-col">
				<AppHeader />
				<main className="h-svh-no-header w-full overflow-y-auto">
					<Outlet />
				</main>
				<AlertCenter alerts={alerts} seenStorageKey="alerts-seen" />
				<LegalPromptController />
				<PrivacySync />
			</div>
		</AbilityProvider>
	);
}
