import { useAbility as useCaslAbility } from "@casl/react";

import type { AppAbility } from "@shared/authorization/core";

/**
 * Reads the ability of the user, for logic that is not markup (a handler, a route guard).
 * For showing or hiding UI use `<Can>`.
 *
 * @returns The ability built by {@link AbilityProvider}.
 */
export function useAbility() {
  return useCaslAbility<AppAbility>();
}
