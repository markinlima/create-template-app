import { Link } from "@tanstack/react-router";
import { PencilIcon } from "lucide-react";

import type { LegalDocumentSummaryModel } from "@shared/routes/models";
import { Can } from "@web/authorization";
import { Badge } from "@web/ui/badge";
import { Button } from "@web/ui/button";
import { Card } from "@web/ui/card";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { DeleteLegalDocumentButton } from "@/modules/admin/legal/components/delete-legal-document-button";
import { PreviewLegalDocumentDialog } from "@/modules/admin/legal/components/preview-legal-document-dialog";
import { PublishLegalDocumentDialog } from "@/modules/admin/legal/components/publish-legal-document-dialog";
import { legalKindLabels } from "@/modules/admin/legal/constants/legal-kind-labels";
import { formatDateTime } from "@/utils/format-date-time";

interface LegalDocumentRowProps {
	document: LegalDocumentSummaryModel;
}

/** A document of the list: what it is, its state and the actions that its state allows. */
export function LegalDocumentRow({ document }: LegalDocumentRowProps) {
	const isDraft = document.status === "draft";

	return (
		<Card className="gap-3 p-4">
			<div className="flex flex-wrap items-center gap-2">
				<Badge>{legalKindLabels[document.kind]}</Badge>
				<Badge variant={isDraft ? "warning" : "default"}>
					{isDraft ? m.admin_legal_draft() : m.admin_legal_version({ version: document.version ?? 0 })}
				</Badge>
				{!document.requiresAcceptance && <Badge>{m.admin_legal_correction()}</Badge>}
			</div>
			<h2 className="font-bold">{document.title}</h2>
			<dl className="text-muted-foreground grid gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
				<div>
					<dt className="font-semibold">{m.admin_legal_created_at()}</dt>
					<dd>{formatDateTime(document.createdAt)}</dd>
				</div>
				<div>
					<dt className="font-semibold">{m.admin_legal_published_at()}</dt>
					<dd>{formatDateTime(document.publishedAt)}</dd>
				</div>
				<div>
					<dt className="font-semibold">{m.admin_legal_effective_at()}</dt>
					<dd>{formatDateTime(document.effectiveAt)}</dd>
				</div>
			</dl>
			<div className="flex flex-wrap justify-end gap-2">
				<PreviewLegalDocumentDialog id={document.id} />
				{!!isDraft && (
					<Can I="update" a="LegalDocument">
						<Button
							variant="outline"
							size="sm"
							raised
							render={<Link to={routes.ADMIN_LEGAL_EDIT_URL} params={{ documentId: document.id }} />}
						>
							<PencilIcon />
							{m.common_edit()}
						</Button>
						<PublishLegalDocumentDialog id={document.id} />
					</Can>
				)}
				<Can I="delete" a="LegalDocument">
					<DeleteLegalDocumentButton id={document.id} title={document.title} />
				</Can>
			</div>
		</Card>
	);
}
