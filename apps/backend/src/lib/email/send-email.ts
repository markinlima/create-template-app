import { env } from "@/env";
import { InternalServerError } from "@/errors/http/internal-server-error";

import { emailMode } from "./email-mode";
import { getEmailTransport } from "./email-transport";

export interface SendEmailOptions {
	to: string;
	subject: string;
	text: string;
}

/**
 * Sends an e-mail by SMTP when the `NODEMAILER_*` settings are set. Without them, outside production, it prints the message (the codes
 * included) in the console instead; in production it refuses, so a missing provider is never silent. In tests nothing is sent or printed.
 */
export async function sendEmail({ to, subject, text }: SendEmailOptions) {
	if (env.NODE_ENV === "test") {
		return;
	}

	if (emailMode.mode === "unavailable") {
		throw new InternalServerError("Nenhum provedor de e-mail configurado.");
	}

	const transport = await getEmailTransport();

	if (transport) {
		await transport.sendMail({ to, subject, text });

		return;
	}

	console.log(`+++++ E-mail (console mode) +++++\nTo: ${to}\nSubject: ${subject}\n${text}\n++++++++++++++++++++++++++++++++++`);
}
