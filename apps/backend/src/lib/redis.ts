import { RedisClient } from "bun";

import { env } from "@/env";

/** The Redis client of the backend (Bun's native one). It connects on the first command, so importing it opens nothing. */
export const redis = new RedisClient(env.REDIS_URL);
