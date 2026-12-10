import type { AbilityBuilder } from "@casl/ability";

import type { AppAbility, DefineAbilityForProps } from "./abilities";

/**
 * Adds the permissions of a user, by role.
 *
 * @remarks
 * EXAMPLE: the `admin`, `manager` and `user` rules below are a demo. Replace them with the
 * project's own roles, after asking the user: permissions are business rules.
 *
 * @param props - The user the abilities are built for.
 * @param builder - The CASL builder that receives the `can` and `cannot` rules.
 */
export function definePermissions(
  { user }: DefineAbilityForProps,
  { can }: AbilityBuilder<AppAbility>,
) {
  if (!user.emailVerified) {
    return;
  }

  if (user.role === "admin") {
    can("manage", "all");
    return;
  }

  // EXAMPLE: a manager keeps the legal documents and the alerts (drafts, edits, publishing) but can't delete them: that is the admin's.
  if (user.role === "manager") {
    can(["read", "create", "update"], "LegalDocument");
    can(["read", "create", "update"], "Alert");
    return;
  }

  if (user.role === "user") {
    can("read", "ExamplePost");
    can("create", "ExamplePost");
    can(["update", "delete"], "ExamplePost", { authorId: user.id });
  }
}
