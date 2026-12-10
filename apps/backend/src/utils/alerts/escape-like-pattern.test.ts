import { describe, expect, it } from "bun:test";

import { escapeLikePattern } from "./escape-like-pattern";

describe("escapeLikePattern", () => {
	it("leaves a plain text as it is", () => {
		expect(escapeLikePattern("manutenção")).toBe("manutenção");
	});

	it("escapes the characters that mean something in a LIKE pattern, so they are searched literally", () => {
		expect(escapeLikePattern("100%_ok")).toBe("100\\%\\_ok");
		expect(escapeLikePattern("a\\b")).toBe("a\\\\b");
	});
});
