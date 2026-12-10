import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ServerCrashIcon } from "lucide-react";
import { z } from "zod";

import { ErrorFeedback } from "@/components/status/error-feedback";
import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";

export const Route = createFileRoute("/error/server-error/")({
	validateSearch: z.object({ redirect: z.string().optional() }),
	component: RouteComponent,
});

function RouteComponent() {
	const { redirect } = Route.useSearch();
	const navigate = useNavigate();

	return (
		<ErrorFeedback.presets.generic
			icon={ServerCrashIcon}
			title={m.status_server_down_title()}
			description={m.status_server_down_text()}
			reset={() => navigate({ to: redirect || routes.HOME_URL })}
			className="flex h-svh w-full items-center justify-center"
		/>
	);
}
