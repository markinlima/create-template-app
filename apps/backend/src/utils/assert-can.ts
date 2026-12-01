import type { AppAbility, AppAction, AppSubject } from "@shared/authorization/core";

import { ForbiddenError } from "@/errors/http/forbidden-error";

export interface AssertCanOptions {
	ability: AppAbility;
	action: AppAction;
	/** A type (`"ExamplePost"`) or an object tagged with `subject("ExamplePost", object)`, when the rule has conditions. */
	subject: AppSubject;
}

/** Throws a 403 unless the ability allows the action. The rules live in `@shared/authorization`, the same ones the web asks. */
export function assertCan({ ability, action, subject }: AssertCanOptions) {
	if (ability.cannot(action, subject)) {
		throw new ForbiddenError();
	}
}
