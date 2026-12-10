import Elysia from "elysia";

import { getRequestLocale } from "@/utils/locale/get-request-locale";

/** Gives the handlers of the routes that use it `locale`: the language of the request, read from the cookie of the web app (`en` when invalid). */
export function localePlugin() {
	return new Elysia({ name: "locale" }).derive({ as: "scoped" }, ({ request }) => ({
		locale: getRequestLocale(request.headers),
	}));
}
