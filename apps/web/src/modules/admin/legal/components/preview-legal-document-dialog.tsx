import { EyeIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { useGetManagedLegalDocument } from "@/gen/api/hooks/useGetManagedLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";
import { LegalMarkdown } from "@/modules/legal/components/legal-markdown";

interface PreviewLegalDocumentDialogProps {
	id: string;
}

/** The button that shows the document as the user reads it, with the markdown rendered. The text is read when the dialog opens, because the list only has summaries. */
export function PreviewLegalDocumentDialog({ id }: PreviewLegalDocumentDialogProps) {
	const [isOpen, setIsOpen] = useState(false);
	const { data, isPending } = useGetManagedLegalDocument({ id }, { query: { enabled: isOpen } });

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<Dialog.trigger
				render={
					<Button variant="outline" size="sm" raised>
						<EyeIcon />
						{m.admin_legal_preview()}
					</Button>
				}
			/>
			<Dialog.content className="max-w-2xl">
				<Dialog.header>
					<Dialog.title>
						<RoundedIcon>
							<EyeIcon />
						</RoundedIcon>
						{data?.document.title ?? m.admin_legal_preview_title()}
					</Dialog.title>
					<Dialog.description>{m.admin_legal_preview_description()}</Dialog.description>
				</Dialog.header>
				<div className="max-h-[60svh] overflow-y-auto">
					{!!isPending && isOpen && (
						<p role="status" className="text-muted-foreground text-sm">
							{m.admin_legal_loading_text()}
						</p>
					)}
					{!!data && <LegalMarkdown>{data.document.content}</LegalMarkdown>}
				</div>
			</Dialog.content>
		</Dialog>
	);
}
