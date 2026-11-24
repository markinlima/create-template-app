import type Elysia from "elysia";

import { configureAbility } from "@shared/authorization";

import { authPlugin } from "./auth-plugin";

const { defineAbilityFor } = configureAbility();

/**
 * `authPlugin()` (a verified session, or 401) plus the `ability` of the user, built from the same rules the web uses
 * (`@shared/authorization`). Check it in the handler with `assertCan({ ability, action, subject })`.
 */
export function abilityPlugin() {
	return (app: Elysia) =>
		app.use(authPlugin()).derive(({ session }) => ({
			ability: defineAbilityFor({ user: session.user }),
		}));
}
