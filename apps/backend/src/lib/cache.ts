import { redis } from "./redis";

/** What the cache needs from a Redis client. */
export interface CacheClient {
	get: (key: string) => Promise<string | null>;
	set: (key: string, value: string, ttlInSeconds: number) => Promise<unknown>;
	del: (key: string) => Promise<unknown>;
}

export interface SetCachedOptions {
	key: string;
	value: unknown;
	/** How long, in seconds, the value is kept. */
	ttlInSeconds: number;
}

const WARN_EVERY_IN_MS = 60_000;

/**
 * A JSON cache over Redis. It is only a cache: when Redis can't be reached, a read is a miss and a write does nothing, so the request goes on
 * with the database, and the failure is logged at most once a minute.
 */
export function createCache(client: CacheClient) {
	let lastWarnAt = 0;

	function warn(error: unknown) {
		if (Date.now() - lastWarnAt < WARN_EVERY_IN_MS) {
			return;
		}

		lastWarnAt = Date.now();
		console.warn("[cache] Redis is unreachable, going on without the cache:", error instanceof Error ? error.message : error);
	}

	return {
		/** The stored value, or `undefined` when there is none (a stored `null` comes back as `null`). */
		async get<Value>(key: string): Promise<Value | undefined> {
			try {
				const raw = await client.get(key);

				return raw === null ? undefined : (JSON.parse(raw) as Value);
			} catch (error) {
				warn(error);

				return undefined;
			}
		},
		async set({ key, value, ttlInSeconds }: SetCachedOptions) {
			try {
				await client.set(key, JSON.stringify(value), ttlInSeconds);
			} catch (error) {
				warn(error);
			}
		},
		async delete(key: string) {
			try {
				await client.del(key);
			} catch (error) {
				warn(error);
			}
		},
	};
}

export const cache = createCache({
	get: (key) => redis.get(key),
	set: (key, value, ttlInSeconds) => redis.set(key, value, "EX", ttlInSeconds),
	del: (key) => redis.del(key),
});
