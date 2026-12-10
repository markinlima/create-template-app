import { describe, expect, it } from "bun:test";

import { getRequestLocale } from "./get-request-locale";

function headersWith(cookie?: string) {
	return new Headers(cookie ? { cookie } : {});
}

describe("getRequestLocale", () => {
	it("reads the language cookie the web app writes", () => {
		expect(getRequestLocale(headersWith("PARAGLIDE_LOCALE=pt-BR"))).toBe("pt-BR");
		expect(getRequestLocale(headersWith("a=1; PARAGLIDE_LOCALE=en; b=2"))).toBe("en");
	});

	it("falls back to english when there is no cookie or no language cookie", () => {
		expect(getRequestLocale(headersWith())).toBe("en");
		expect(getRequestLocale(headersWith("session=abc"))).toBe("en");
	});

	it("falls back to english for a language that is invalid or not supported", () => {
		expect(getRequestLocale(headersWith("PARAGLIDE_LOCALE=fr"))).toBe("en");
		expect(getRequestLocale(headersWith("PARAGLIDE_LOCALE=%3Cscript%3E"))).toBe("en");
		expect(getRequestLocale(headersWith("PARAGLIDE_LOCALE="))).toBe("en");
	});

	it("ignores case and ignores the Accept-Language header", () => {
		expect(getRequestLocale(headersWith("PARAGLIDE_LOCALE=pt-br"))).toBe("pt-BR");
		expect(getRequestLocale(new Headers({ "accept-language": "pt-BR" }))).toBe("en");
	});
});
