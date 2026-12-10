import type { ErrorComponentProps } from "@tanstack/react-router";
import { isAxiosError } from "axios";
import { AlertTriangleIcon, LockKeyholeIcon, SearchXIcon } from "lucide-react";

import { ErrorFeedback } from "@/components/status/error-feedback";
import { m } from "@/gen/i18n/paraglide/messages";

/** What a route shows when it fails to load, depending on what the API answered. It is the default of the router. */
export function RouteError({ error }: ErrorComponentProps) {
	if (isAxiosError(error)) {
		if (error.response?.status === 404) {
			return (
				<ErrorFeedback.presets.generic
					icon={SearchXIcon}
					title={m.status_not_found_title()}
					description={m.status_not_found_text()}
					error={error}
					className="flex h-full w-full items-center justify-center"
				/>
			);
		}
		if (error.response?.status === 403) {
			return (
				<ErrorFeedback.presets.generic
					icon={LockKeyholeIcon}
					title={m.status_forbidden_title()}
					description={m.status_forbidden_text()}
					error={error}
					className="flex h-full w-full items-center justify-center"
				/>
			);
		}
		if (error.response?.status === 400) {
			return (
				<ErrorFeedback.presets.generic
					icon={AlertTriangleIcon}
					title={m.status_bad_request_title()}
					description={m.status_bad_request_text()}
					error={error}
					className="flex h-full w-full items-center justify-center"
				/>
			);
		}
	}

	return (
		<ErrorFeedback.presets.generic
			showHomeButton={false}
			className="flex h-full w-full items-center justify-center"
			error={error instanceof Error ? error : undefined}
		/>
	);
}
