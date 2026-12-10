import type { AlertImportance, AlertLocale, AlertVariant } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";

export const alertLocaleLabels: Record<AlertLocale, string> = {
	"pt-BR": m.language_portuguese(),
	en: m.language_english(),
};

export const alertImportanceLabels: Record<AlertImportance, string> = {
	low: m.admin_alerts_importance_low(),
	medium: m.admin_alerts_importance_medium(),
	high: m.admin_alerts_importance_high(),
};

export const alertVariantLabels: Record<AlertVariant, string> = {
	info: m.admin_alerts_variant_info(),
	update: m.admin_alerts_variant_update(),
	warning: m.admin_alerts_variant_warning(),
};
