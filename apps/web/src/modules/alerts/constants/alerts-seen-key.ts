/** The browser key under which a user's seen alerts are remembered. It has the user id, so users of the same browser don't share it. */
export function getAlertsSeenKey(userId: string) {
	return `alerts-seen:${userId}`;
}
