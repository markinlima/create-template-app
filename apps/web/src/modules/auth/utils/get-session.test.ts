import { describe, expect, it } from "bun:test";

import { QueryClient } from "@tanstack/react-query";

import { setSessionData } from "@/hooks/custom-hook-options/user/utils/set-session-data";

import { getSession } from "./get-session";

const user = {
	id: "1",
	name: "Demo",
	email: "demo@example.com",
	emailVerified: true,
	username: null,
	image: null,
	role: "user",
};

const legal = { accepted: true, enforced: false, pending: [], upcoming: [] };

describe("getSession", () => {
	it("returns the user of the cached session", async () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session: { user, session: { id: "s1", expiresAt: "2030-01-01T00:00:00.000Z" }, legal, privacy: null } });

		expect(await getSession(queryClient)).toEqual({ user, legal, privacy: null });
	});

	it("returns null when the cached session is anonymous", async () => {
		const queryClient = new QueryClient();
		setSessionData({ queryClient, session: null });

		expect(await getSession(queryClient)).toBeNull();
	});
});
