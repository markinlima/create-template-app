import type { ComponentType } from "react";

import type { AppAction, AppSubject } from "@shared/authorization/core";

/** One feature of the panel: its page, how it is described in the navigation and the permission it needs. */
export interface AdminSection {
	/** The route of its page. */
	url: string;
	label: string;
	description: string;
	icon: ComponentType<{ className?: string }>;
	/** The permission needed to see it. Without one, any signed-in user can: the section only acts on their own data. */
	permission?: { action: AppAction; subject: AppSubject };
}
