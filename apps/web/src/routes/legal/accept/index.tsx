import { createFileRoute, redirect } from "@tanstack/react-router";

import { NO_INDEX } from "@web/seo";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { getSession } from "@/modules/auth/utils/get-session";
import { LegalAcceptPage } from "@/modules/legal/components/legal-accept-page";

export const Route = createFileRoute("/legal/accept/")({
	head: () => ({ meta: [{ title: m.legal_accept_page_title() }, { name: "robots", content: NO_INDEX }] }),
	component: LegalAcceptPage,
	beforeLoad: async ({ location, context }) => {
		const session = await getSession(context.queryClient);

		if (!session) {
			throw redirect({ to: routes.LOGIN_URL, search: { redirect: location.pathname } });
		}

		// ? Nothing left to accept: back to the app (this page is only for who has to accept).
		if (session.legal.accepted) {
			throw redirect({ to: routes.DEFAULT_AUTHENTICATED_URL });
		}
	},
});
