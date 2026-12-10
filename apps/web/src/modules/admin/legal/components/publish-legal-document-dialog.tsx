import { SendIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { m } from "@/gen/i18n/paraglide/messages";
import { PublishLegalDocumentForm } from "@/modules/admin/legal/components/publish-legal-document-form";

interface PublishLegalDocumentDialogProps {
	id: string;
}

/** The button that publishes a draft. Publishing is final: the version can't be edited afterwards. */
export function PublishLegalDocumentDialog({ id }: PublishLegalDocumentDialogProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<Dialog.trigger
				render={
					<Button size="sm" raised>
						<SendIcon />
						{m.admin_legal_publish()}
					</Button>
				}
			/>
			<Dialog.content>
				<Dialog.header>
					<Dialog.title>
						<RoundedIcon variant="warn">
							<SendIcon />
						</RoundedIcon>
						{m.admin_legal_publish_title()}
					</Dialog.title>
					<Dialog.description>{m.admin_legal_publish_description()}</Dialog.description>
				</Dialog.header>
				<PublishLegalDocumentForm id={id} onDone={() => setIsOpen(false)} />
			</Dialog.content>
		</Dialog>
	);
}
