import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { SESSION_QUERY_KEY, setSessionData } from "./set-session-data";
import { setSessionPrivacy } from "./set-session-privacy";

const privacy = {
	consentVersion: 1,
	choices: { anonymousMetrics: true, improveWithMyData: false },
	source: "banner" as const,
	answeredAt: "2030-01-01T00:00:00.000Z",
};

const session = {
	user: { id: "1", name: "Demo", email: "demo@example.com", emailVerified: true, username: null, image: null, role: "user" },
	session: { id: "s1", expiresAt: "2030-01-01T00:00:00.000Z" },
	legal: { accepted: true, enforced: false, pending: [], upcoming: [] },
	privacy: null as typeof privacy | null,
};

describe("setSessionPrivacy", () => {
	it("replaces the privacy answer of the cached session and keeps the rest", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session });

		setSessionPrivacy({ queryClient, privacy });

		const cached = queryClient.getQueryData<{ session: typeof session }>(SESSION_QUERY_KEY);

		expect(cached?.session.privacy).toEqual(privacy);
		expect(cached?.session.user).toEqual(session.user);
	});

	it("does nothing when there is no cached session or it is anonymous", () => {
		const queryClient = new QueryClient();

		setSessionPrivacy({ queryClient, privacy });
		expect(queryClient.getQueryData(SESSION_QUERY_KEY)).toBeUndefined();

		setSessionData({ queryClient, session: null });
		setSessionPrivacy({ queryClient, privacy });
		expect(queryClient.getQueryData(SESSION_QUERY_KEY)).toEqual({ session: null });
	});
});
