import { createFileRoute } from "@tanstack/react-router";

import { m } from "@/gen/i18n/paraglide/messages";
import { LegalDocumentPage } from "@/modules/legal/components/legal-document-page";

export const Route = createFileRoute("/_landing-pages/legal/privacy/")({
	head: () => ({ meta: [{ title: m.legal_privacy_title() }] }),
	component: RouteComponent,
});

function RouteComponent() {
	return <LegalDocumentPage kind="privacy" />;
}
