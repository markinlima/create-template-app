import type z from "zod";

import type { backendEnvSchema } from "@shared/env/backend";

type BackendEnv = z.infer<typeof backendEnvSchema>;

export type EmailSettings = Pick<
	BackendEnv,
	"NODEMAILER_FROM" | "NODEMAILER_HOST" | "NODEMAILER_PORT" | "NODEMAILER_USER" | "NODEMAILER_PASS"
>;

export interface ResolveEmailModeOptions {
	settings: EmailSettings;
	nodeEnv: BackendEnv["NODE_ENV"];
}

export type EmailMode =
	/** Every setting is there: the e-mails are sent by SMTP. */
	| { mode: "smtp"; from: string; host: string; port: number; user: string; pass: string }
	/** Settings are missing outside production: the e-mails are printed in the console. */
	| { mode: "console"; missing: string[] }
	/** Settings are missing in production: nothing can be sent, and nothing is printed (a code in a log is a leak). */
	| { mode: "unavailable"; missing: string[] };

/** Decides how the e-mails go out from the settings: sent, printed in the console (never in production), or not at all. */
export function resolveEmailMode({ settings, nodeEnv }: ResolveEmailModeOptions): EmailMode {
	const { NODEMAILER_FROM: from, NODEMAILER_HOST: host, NODEMAILER_PORT: port, NODEMAILER_USER: user, NODEMAILER_PASS: pass } = settings;

	if (from && host && port && user && pass) {
		return { mode: "smtp", from, host, port, user, pass };
	}

	const missing = Object.entries(settings)
		.filter(([, value]) => !value)
		.map(([key]) => key);

	return { mode: nodeEnv === "production" ? "unavailable" : "console", missing };
}
