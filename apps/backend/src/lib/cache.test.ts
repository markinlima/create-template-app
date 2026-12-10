import { describe, expect, it } from "bun:test";

import { type CacheClient, createCache } from "./cache";

function memoryClient() {
	const store = new Map<string, { value: string; ttl: number }>();

	const client: CacheClient = {
		get: async (key) => store.get(key)?.value ?? null,
		set: async (key, value, ttl) => {
			store.set(key, { value, ttl });
		},
		del: async (key) => {
			store.delete(key);
		},
	};

	return { client, store };
}

const unreachable: CacheClient = {
	get: async () => {
		throw new Error("connection refused");
	},
	set: async () => {
		throw new Error("connection refused");
	},
	del: async () => {
		throw new Error("connection refused");
	},
};

describe("createCache", () => {
	it("stores a value as JSON with its TTL and reads it back", async () => {
		const { client, store } = memoryClient();
		const cache = createCache(client);

		await cache.set({ key: "a", value: { id: 1 }, ttlInSeconds: 30 });

		expect(store.get("a")).toEqual({ value: '{"id":1}', ttl: 30 });
		expect(await cache.get<{ id: number }>("a")).toEqual({ id: 1 });
	});

	it("answers undefined for a missing key and null for a stored null", async () => {
		const cache = createCache(memoryClient().client);

		expect(await cache.get("missing")).toBeUndefined();

		await cache.set({ key: "empty", value: null, ttlInSeconds: 30 });

		expect(await cache.get("empty")).toBeNull();
	});

	it("deletes a key", async () => {
		const cache = createCache(memoryClient().client);

		await cache.set({ key: "a", value: 1, ttlInSeconds: 30 });
		await cache.delete("a");

		expect(await cache.get("a")).toBeUndefined();
	});

	it("goes on without the cache when Redis is unreachable", async () => {
		const cache = createCache(unreachable);

		await cache.set({ key: "a", value: 1, ttlInSeconds: 30 });
		await cache.delete("a");

		expect(await cache.get("a")).toBeUndefined();
	});
});
