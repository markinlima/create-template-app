import { describe, expect, it } from "bun:test";

import { subject } from "@casl/ability";

import { configureAbility } from "@shared/authorization";

import { ForbiddenError } from "@/errors/http/forbidden-error";

import { assertCan } from "./assert-can";

const { defineAbilityFor } = configureAbility();

const user = {
	id: "user-1",
	name: "User",
	email: "user@example.com",
	emailVerified: true,
	username: null,
	image: null,
	role: "user",
};

describe("assertCan", () => {
	it("does nothing when the ability allows the action", () => {
		const ability = defineAbilityFor({ user });

		expect(() => assertCan({ ability, action: "update", subject: subject("ExamplePost", { authorId: "user-1" }) })).not.toThrow();
	});

	it("throws a ForbiddenError when the ability does not allow it", () => {
		const ability = defineAbilityFor({ user });

		expect(() => assertCan({ ability, action: "update", subject: subject("ExamplePost", { authorId: "other" }) })).toThrow(ForbiddenError);
	});
});
