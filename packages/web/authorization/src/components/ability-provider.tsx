import { AbilityProvider as CaslAbilityProvider } from "@casl/react";
import { type ReactNode, useMemo } from "react";

import { createAppAbility } from "@shared/authorization/core";
import type { UserModel } from "@shared/routes/models";

import { defineAbilityFor } from "../lib/define-ability-for";

/** Props of {@link AbilityProvider}. */
export interface AbilityProviderProps {
  /** The signed-in user, from the Better Auth session. `null` or `undefined` while there is no session: the ability is empty. */
  user: UserModel | null | undefined;
  children: ReactNode;
}

/**
 * Provides the ability of the user to the tree, for {@link Can} and {@link useAbility}.
 * Mount it once, near the root, below the session.
 *
 * @param props - See {@link AbilityProviderProps}.
 */
export function AbilityProvider({ user, children }: AbilityProviderProps) {
  const ability = useMemo(
    () => (user ? defineAbilityFor({ user }) : createAppAbility()),
    [user],
  );

  return <CaslAbilityProvider value={ability}>{children}</CaslAbilityProvider>;
}
