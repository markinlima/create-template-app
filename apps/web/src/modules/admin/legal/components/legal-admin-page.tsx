import { Link } from "@tanstack/react-router";
import { PlusIcon, ScrollTextIcon } from "lucide-react";

import { Can } from "@web/authorization";
import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { useListLegalDocuments } from "@/gen/api/hooks/useListLegalDocuments";
import { m } from "@/gen/i18n/paraglide/messages";
import { AdminPage } from "@/modules/admin/layout/components/admin-page";
import { LegalDocumentRow } from "@/modules/admin/legal/components/legal-document-row";

/** The page of the legal documents: the drafts and the published versions, with the actions of each. */
export function LegalAdminPage() {
	const { data, isPending } = useListLegalDocuments();

	return (
		<AdminPage
			title={m.admin_section_legal_label()}
			description={m.admin_legal_description()}
			icon={ScrollTextIcon}
			actions={
				<Can I="create" a="LegalDocument">
					<Button raised render={<Link to={routes.ADMIN_LEGAL_NEW_URL} />}>
						<PlusIcon />
						{m.admin_legal_new()}
					</Button>
				</Can>
			}
		>
			{!!isPending && (
				<p role="status" className="text-muted-foreground text-sm">
					{m.common_loading()}
				</p>
			)}
			{!!data && data.items.length === 0 && <p className="text-muted-foreground text-sm">{m.admin_legal_empty()}</p>}
			<div className="flex flex-col gap-3">
				{data?.items.map((document) => (
					<LegalDocumentRow key={document.id} document={document} />
				))}
			</div>
		</AdminPage>
	);
}
