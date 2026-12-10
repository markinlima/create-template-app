import { createFileRoute } from "@tanstack/react-router";

import { m } from "@/gen/i18n/paraglide/messages";
import { LegalDocumentPage } from "@/modules/legal/components/legal-document-page";

export const Route = createFileRoute("/_landing-pages/legal/terms/")({
	head: () => ({ meta: [{ title: m.legal_terms_title() }] }),
	component: RouteComponent,
});

function RouteComponent() {
	return <LegalDocumentPage kind="terms" />;
}
