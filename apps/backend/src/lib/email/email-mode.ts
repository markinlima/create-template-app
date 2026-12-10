import { env } from "@/env";

import { resolveEmailMode } from "./resolve-email-mode";

/** How the e-mails of this process go out, decided once from the env. */
export const emailMode = resolveEmailMode({ settings: env, nodeEnv: env.NODE_ENV });
