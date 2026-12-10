import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { getSessionQueryKey } from "@/gen/api/hooks/useGetSession";

import { SESSION_QUERY_KEY, setSessionData } from "./set-session-data";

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
	legal: { accepted: true, enforced: false, pending: [], upcoming: [] },
	privacy: null,
};

describe("setSessionData", () => {
	it("uses the key of the generated session query", () => {
		expect(SESSION_QUERY_KEY).toEqual(getSessionQueryKey());
	});

	it("puts the session in the cache under the session query key", () => {
		const queryClient = new QueryClient();

		setSessionData({ queryClient, session });

		expect(queryClient.getQueryData(getSessionQueryKey())).toEqual({ session });
	});

	it("sets the cache to an anonymous session with null", () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session });

		setSessionData({ queryClient, session: null });

		expect(queryClient.getQueryData(getSessionQueryKey())).toEqual({ session: null });
	});
});
