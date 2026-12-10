import type { LegalKind } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";

/** How each kind of legal document is named for the people who keep them. */
export const legalKindLabels: Record<LegalKind, string> = {
	terms: m.admin_legal_kind_terms(),
	privacy: m.admin_legal_kind_privacy(),
};
