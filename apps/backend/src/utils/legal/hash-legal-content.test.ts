import { describe, expect, it } from "bun:test";

import { hashLegalContent } from "./hash-legal-content";

describe("hashLegalContent", () => {
	it("returns the sha256 of the text in hex", () => {
		expect(hashLegalContent("abc")).toBe("ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad");
	});

	it("changes when one character changes", () => {
		expect(hashLegalContent("Termos.")).not.toBe(hashLegalContent("Termos!"));
	});
});
