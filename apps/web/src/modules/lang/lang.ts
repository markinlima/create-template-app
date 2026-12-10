import { defineLang } from "@shared/lang";

import { authMessages } from "./messages/auth.ts";
import { commonMessages } from "./messages/common.ts";
import { landingMessages } from "./messages/landing.ts";
import { languagesMessages } from "./messages/languages.ts";
import { settingsMessages } from "./messages/settings.ts";
import { statusMessages } from "./messages/status.ts";

export const lang = defineLang({
	output: "./src/gen/i18n",
	locales: {
		"pt-BR": {
			...authMessages["pt-BR"],
			...commonMessages["pt-BR"],
			...landingMessages["pt-BR"],
			...languagesMessages["pt-BR"],
			...settingsMessages["pt-BR"],
			...statusMessages["pt-BR"],
		},
		en: {
			...authMessages.en,
			...commonMessages.en,
			...landingMessages.en,
			...languagesMessages.en,
			...settingsMessages.en,
			...statusMessages.en,
		},
	},
});
