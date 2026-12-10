import { BellRingIcon, CookieIcon, ScrollTextIcon, UserRoundXIcon } from "lucide-react";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import type { AdminSection } from "@/modules/admin/layout/types/admin-section";

/**
 * EXAMPLE: the features of the panel, one page each. Add a section here and a route under `routes/admin/` for the next feature, and
 * remove the ones the project doesn't have.
 */
export const adminSections: AdminSection[] = [
	{
		url: routes.ADMIN_LEGAL_URL,
		label: m.admin_section_legal_label(),
		description: m.admin_section_legal_description(),
		icon: ScrollTextIcon,
		permission: { action: "read", subject: "LegalDocument" },
	},
	{
		url: routes.ADMIN_ALERTS_URL,
		label: m.admin_section_alerts_label(),
		description: m.admin_section_alerts_description(),
		icon: BellRingIcon,
		permission: { action: "read", subject: "Alert" },
	},
	{
		url: routes.ADMIN_PRIVACY_URL,
		label: m.admin_section_privacy_label(),
		description: m.admin_section_privacy_description(),
		icon: CookieIcon,
	},
	{
		url: routes.ADMIN_ACCOUNT_URL,
		label: m.admin_section_account_label(),
		description: m.admin_section_account_description(),
		icon: UserRoundXIcon,
	},
];
