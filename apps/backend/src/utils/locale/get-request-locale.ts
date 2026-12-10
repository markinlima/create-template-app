import { localeCookieName, resolveLocale } from "@shared/lang";

/**
 * The language of a request: the cookie the web app writes (`localeCookieName`). A missing, invalid or unsupported value is `en`.
 * `Accept-Language` is not read on purpose: the web app already turns the browser language into this cookie.
 */
export function getRequestLocale(headers: Headers) {
	const cookies = new Bun.CookieMap(headers.get("cookie") ?? "");

	return resolveLocale(cookies.get(localeCookieName));
}
