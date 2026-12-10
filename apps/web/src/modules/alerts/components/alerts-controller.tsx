import { AlertCenter } from "@web/alert";

import { getAlertsSeenKey } from "@/modules/alerts/constants/alerts-seen-key";
import { useAlertItems } from "@/modules/alerts/hooks/use-alert-items";
import { useActiveSession } from "@/modules/auth/hooks/use-active-session";

/** The notices of the app, read from the API and shown once to each user by `AlertCenter`. Mounted in the private area. */
export function AlertsController() {
	const { user } = useActiveSession();
	const alerts = useAlertItems();

	if (!alerts) {
		return null;
	}

	return <AlertCenter alerts={alerts} seenStorageKey={getAlertsSeenKey(user.id)} />;
}
