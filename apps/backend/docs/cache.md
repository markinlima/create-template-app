# Cache

The backend caches with Redis, through Bun's native client (`src/lib/redis.ts`). `REDIS_URL` points to the `redis` service of `docker-compose.services.yml`.

- `src/lib/cache.ts` stores JSON with a TTL (`get`, `set`, `delete`). It is only a cache: when Redis can't be reached, a read is a miss and a write does nothing, so the request goes on with the database. The failure is logged at most once a minute, and the server says at startup whether Redis answers.
- Today it holds the published legal documents and the last acceptance of each user (`LEGAL_CACHE_TTL_IN_SECONDS`), read on every session request. Publishing, deleting and accepting clear their keys, and the cache is shared by every instance.
- Key names are `<area>:<what>[:<id>]` (`legal:last-acceptance:<userId>`).

Better Auth's cookie cache is off: it would delay the end of a session (sign-out, account deletion) by its TTL.
