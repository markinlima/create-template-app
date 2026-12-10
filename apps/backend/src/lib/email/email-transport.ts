import type { Transporter } from "nodemailer";

import { emailMode } from "./email-mode";

let transport: Promise<Transporter> | undefined;

/**
 * The SMTP transport, or `null` when the settings aren't all there (console mode or unavailable). Nodemailer is loaded only when it is
 * needed, and it opens the connection when the first message goes out.
 */
export function getEmailTransport() {
	if (emailMode.mode !== "smtp") {
		return null;
	}

	const { from, host, port, user, pass } = emailMode;

	transport ??= import("nodemailer").then(({ createTransport }) =>
		createTransport(
			{
				host,
				port,
				// NOTE: 465 is the port of SMTP over TLS from the start; the others upgrade the connection (STARTTLS)
				secure: port === 465,
				auth: { user, pass },
			},
			{ from },
		),
	);

	return transport;
}
