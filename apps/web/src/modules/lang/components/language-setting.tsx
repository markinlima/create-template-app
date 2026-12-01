import { Button } from "@web/ui/button";

import { m } from "@/gen/i18n/paraglide/messages";
import { getLocale, type Locale, locales, setLocale } from "@/gen/i18n/paraglide/runtime";

const languageNames: Record<Locale, () => string> = {
	"pt-BR": () => m.language_portuguese(),
	en: () => m.language_english(),
};

/**
 * EXAMPLE: the language choice of the settings page. `setLocale` saves it in the browser and reloads the page, so every text is rendered again in the new language.
 */
export function LanguageSetting() {
	const currentLocale = getLocale();

	return (
		<div className="flex items-center justify-between gap-4">
			<div className="flex flex-col gap-1">
				<span className="font-medium">{m.settings_language_label()}</span>
				<p className="text-muted-foreground text-sm">{m.settings_language_description()}</p>
			</div>
			<div className="flex gap-2">
				{locales.map((locale) => (
					<Button key={locale} variant={locale === currentLocale ? "primary" : "outline"} onClick={() => setLocale(locale)}>
						{languageNames[locale]()}
					</Button>
				))}
			</div>
		</div>
	);
}
