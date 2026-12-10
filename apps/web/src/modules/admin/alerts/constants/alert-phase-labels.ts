import type { AlertPhase } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";

export const alertPhaseLabels: Record<AlertPhase, string> = {
	draft: m.admin_alerts_phase_draft(),
	scheduled: m.admin_alerts_phase_scheduled(),
	active: m.admin_alerts_phase_active(),
	ended: m.admin_alerts_phase_ended(),
};
