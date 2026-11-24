import { defineInternationalization } from "@shared/internationalization";

import { languagesMessages } from "./messages/languages";
import { settingsMessages } from "./messages/settings";

/**
 * The texts of the app, joined from the files of `messages/` (one per area). The locales come from `@shared/internationalization`:
 * a locale or a key that is missing in one of them is a type error. The generated code is in `src/gen/i18n` and is imported from
 * `@/gen/i18n/paraglide/messages` (`m.<key>()`).
 */
export const internationalization = defineInternationalization({
	output: "./src/gen/i18n",
	locales: {
		"pt-BR": { ...settingsMessages["pt-BR"], ...languagesMessages["pt-BR"] },
		en: { ...settingsMessages.en, ...languagesMessages.en },
	},
});
