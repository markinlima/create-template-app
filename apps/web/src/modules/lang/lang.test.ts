import { describe, expect, it } from "bun:test";

import { findMessageProblems } from "@shared/lang/node";

import { lang } from "./lang";

describe("lang", () => {
	it("implements every locale of @shared/lang", () => {
		expect(findMessageProblems({ locales: lang.locales })).toEqual([]);
	});
});
