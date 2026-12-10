import { describe, expect, it } from "bun:test";

import { messages } from "./messages";
import { isMessageKey, translate } from "./translate";

describe("translate", () => {
	it("returns the text of the locale", () => {
		expect(translate("error_not_found", { locale: "en" })).toBe("Not found.");
		expect(translate("error_not_found", { locale: "pt-BR" })).toBe("Não encontrado.");
	});

	it("fills the params of the text", () => {
		expect(translate("email_deletion_requested_body", { locale: "en", params: { days: 30 } })).toContain("in 30 days");
	});

	it("uses english when it is given no locale and outside a request", () => {
		expect(translate("error_invalid_data")).toBe("Invalid data.");
	});

	it("has the same keys in every locale", () => {
		expect(Object.keys(messages["pt-BR"]).sort()).toEqual(Object.keys(messages.en).sort());
	});

	it("tells whether a string is a message key", () => {
		expect(isMessageKey("INVALID_OTP")).toBe(true);
		expect(isMessageKey("SOMETHING_ELSE")).toBe(false);
	});
});
