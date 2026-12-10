import { m } from "@/gen/i18n/paraglide/messages";

/** The texts of the splash screen, read when it renders so they follow the locale. */
export function getLoadingPhrases() {
	return [m.status_loading_1(), m.status_loading_2(), m.status_loading_3()];
}

/** The titles an error screen may show when none is given. */
export function getErrorTitles() {
	return [m.status_error_title_1(), m.status_error_title_2()];
}

/** The descriptions an error screen may show when none is given. */
export function getErrorPhrases() {
	return [m.status_error_text()];
}
