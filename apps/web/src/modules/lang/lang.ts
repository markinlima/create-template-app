import { defineLang } from "@shared/lang";

import { adminMessages } from "./messages/admin.ts";
import { authMessages } from "./messages/auth.ts";
import { commonMessages } from "./messages/common.ts";
import { landingMessages } from "./messages/landing.ts";
import { languagesMessages } from "./messages/languages.ts";
import { legalMessages } from "./messages/legal.ts";
import { privacyMessages } from "./messages/privacy.ts";
import { settingsMessages } from "./messages/settings.ts";
import { statusMessages } from "./messages/status.ts";

/**
 * The texts of the app, joined from the files of `messages/` (one per area). The locales come from `@shared/lang`:
 * a locale or a key that is missing in one of them is a type error. The generated code is in `src/gen/i18n` and is imported from
 * `@/gen/i18n/paraglide/messages` (`m.<key>()`).
 */
export const lang = defineLang({
	output: "./src/gen/i18n",
	locales: {
		"pt-BR": {
			...adminMessages["pt-BR"],
			...authMessages["pt-BR"],
			...commonMessages["pt-BR"],
			...landingMessages["pt-BR"],
			...languagesMessages["pt-BR"],
			...legalMessages["pt-BR"],
			...privacyMessages["pt-BR"],
			...settingsMessages["pt-BR"],
			...statusMessages["pt-BR"],
		},
		en: {
			...adminMessages.en,
			...authMessages.en,
			...commonMessages.en,
			...landingMessages.en,
			...languagesMessages.en,
			...legalMessages.en,
			...privacyMessages.en,
			...settingsMessages.en,
			...statusMessages.en,
		},
	},
});
