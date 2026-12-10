import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { SESSION_QUERY_KEY, setSessionData } from "./set-session-data";
import { setSessionLegal } from "./set-session-legal";

const session = {
	user: {
		id: "1",
		name: "Demo",
		email: "demo@example.com",
		emailVerified: true,
		username: null,
		image: null,
		role: "user",
	},
	session: { id: "s1", expiresAt: "2030-01-01T00:00:00.000Z" },
	legal: {
		accepted: false,
		enforced: false,
		pending: [{ kind: "terms" as const, documentId: "d1", version: 2, effectiveAt: "2030-01-01T00:00:00.000Z" }],
		upcoming: [],
	},
	privacy: null,
};

const accepted = { accepted: true, enforced: false, pending: [], upcoming: [] };

describe("setSessionLegal", () => {
	it("replaces the legal status of the cached session and keeps the rest", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session });

		setSessionLegal({ queryClient, legal: accepted });

		const cached = queryClient.getQueryData<{ session: typeof session }>(SESSION_QUERY_KEY);

		expect(cached?.session.legal).toEqual(accepted);
		expect(cached?.session.user).toEqual(session.user);
	});

	it("does nothing when there is no cached session", () => {
		const queryClient = new QueryClient();

		setSessionLegal({ queryClient, legal: accepted });

		expect(queryClient.getQueryData(SESSION_QUERY_KEY)).toBeUndefined();
	});

	it("does nothing when the cached session is anonymous", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session: null });

		setSessionLegal({ queryClient, legal: accepted });

		expect(queryClient.getQueryData(SESSION_QUERY_KEY)).toEqual({ session: null });
	});
});
