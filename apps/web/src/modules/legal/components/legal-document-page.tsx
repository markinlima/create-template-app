import type { LegalKind } from "@shared/routes/models";

import { useGetLegalDocument } from "@/gen/api/hooks/useGetLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { LegalMarkdown } from "@/modules/legal/components/legal-markdown";
import { LEGAL_DOCUMENT_STALE_TIME_IN_MS } from "@/modules/legal/constants/legal-document-stale-time";
import { formatDate } from "@/utils/format-date";

interface LegalDocumentPageProps {
	kind: LegalKind;
}

/** A public page with the version in effect of a legal document, read from the API: the source of truth, not a file of the project. */
export function LegalDocumentPage({ kind }: LegalDocumentPageProps) {
	const { data, isPending } = useGetLegalDocument({ kind }, { query: { staleTime: LEGAL_DOCUMENT_STALE_TIME_IN_MS, retry: false } });

	if (isPending) {
		return <p className="page-container">{m.legal_loading()}</p>;
	}

	if (!data) {
		return <p className="page-container text-muted-foreground">{m.legal_not_published()}</p>;
	}

	const { document } = data;

	return (
		<article className="page-container space-y-4">
			<LegalMarkdown>{document.content}</LegalMarkdown>
			<p className="text-muted-foreground text-xs">
				{m.legal_version_label()} {document.version}
				{!!document.effectiveAt && ` · ${m.legal_effective_since()} ${formatDate(document.effectiveAt)}`}
			</p>
		</article>
	);
}
