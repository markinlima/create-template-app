import { styleText } from "node:util";

import { emailMode } from "./email-mode";
import { getEmailTransport } from "./email-transport";

/** Says at startup how the e-mails go out: connected to the SMTP server, unable to connect, or in console mode. It never stops the server. */
export async function checkEmail() {
	if (emailMode.mode === "smtp") {
		try {
			await (await getEmailTransport())?.verify();

			console.log(styleText("green", `✉️  E-mail: connected to ${emailMode.host}:${emailMode.port}`));
		} catch (error) {
			console.error(styleText("red", `✉️  E-mail: could not connect to ${emailMode.host}:${emailMode.port}, nothing will be sent:`), error);
		}

		return;
	}

	const missing = emailMode.missing.join(", ");

	if (emailMode.mode === "console") {
		console.warn(
			styleText("yellow", `✉️  E-mail: ${missing} not set. Console mode: e-mails and their codes are printed here instead of being sent.`),
		);

		return;
	}

	console.error(styleText("red", `✉️  E-mail: ${missing} not set. In production nothing can be sent until they are.`));
}
