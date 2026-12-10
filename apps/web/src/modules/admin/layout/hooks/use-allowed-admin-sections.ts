import { useAbility } from "@web/authorization";

import { adminSections } from "@/modules/admin/layout/constants/admin-sections";

/** The sections of the panel the signed-in user may open. */
export function useAllowedAdminSections() {
	const ability = useAbility();

	return adminSections.filter(({ permission }) => !permission || ability.can(permission.action, permission.subject));
}
