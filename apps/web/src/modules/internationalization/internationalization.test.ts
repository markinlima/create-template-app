import { describe, expect, it } from "bun:test";

import { findMessageProblems } from "@shared/internationalization/node";

import { internationalization } from "./internationalization";

describe("internationalization", () => {
	it("implements every locale of @shared/internationalization", () => {
		expect(findMessageProblems({ locales: internationalization.locales })).toEqual([]);
	});
});
