import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { markEmailVerified } from "./mark-email-verified";
import { SESSION_QUERY_KEY, setSessionData } from "./set-session-data";

const session = {
	user: {
		id: "1",
		name: "Demo",
		email: "demo@example.com",
		emailVerified: false,
		username: null,
		image: null,
		role: "user",
	},
	session: { id: "s1", expiresAt: "2030-01-01T00:00:00.000Z" },
	legal: { accepted: true, enforced: false, pending: [], upcoming: [] },
	privacy: null,
};

describe("markEmailVerified", () => {
	it("marks the e-mail of the cached session as verified", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session });

		markEmailVerified({ queryClient, email: "demo@example.com" });

		expect(queryClient.getQueryData<{ session: typeof session }>(SESSION_QUERY_KEY)?.session.user.emailVerified).toBe(true);
	});

	it("leaves the session alone when the e-mail is another one", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session });

		markEmailVerified({ queryClient, email: "other@example.com" });

		expect(queryClient.getQueryData<{ session: typeof session }>(SESSION_QUERY_KEY)?.session.user.emailVerified).toBe(false);
	});

	it("does nothing when there is no cached session", () => {
		const queryClient = new QueryClient();

		markEmailVerified({ queryClient, email: "demo@example.com" });

		expect(queryClient.getQueryData(SESSION_QUERY_KEY)).toBeUndefined();
	});
});
