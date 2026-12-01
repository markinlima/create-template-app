import { type CanProps, Can as CaslCan } from "@casl/react";

import type { AppAbility } from "@shared/authorization/core";

/**
 * Renders its children only when the user may do the action. The one way to show or hide UI by permission.
 *
 * @example
 * <Can I="update" this={subject("ExamplePost", post)}>
 *   <EditButton />
 * </Can>
 */
export function Can(props: CanProps<AppAbility>) {
  return <CaslCan<AppAbility> {...props} />;
}
