import { describe, expect, it } from "bun:test";

import { getLegalDocumentsKey } from "./get-legal-documents-key";

describe("getLegalDocumentsKey", () => {
	it("joins the ids in order", () => {
		expect(getLegalDocumentsKey([{ id: "a" }, { id: "b" }])).toBe("a|b");
	});

	it("changes when a version changes", () => {
		expect(getLegalDocumentsKey([{ id: "a" }, { id: "c" }])).not.toBe(getLegalDocumentsKey([{ id: "a" }, { id: "b" }]));
	});

	it("keeps a missing document as an empty slot", () => {
		expect(getLegalDocumentsKey([undefined, { id: "b" }])).toBe("|b");
	});
});
