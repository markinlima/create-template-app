import { ScrollTextIcon } from "lucide-react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { m } from "@/gen/i18n/paraglide/messages";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { LegalDocumentsReader } from "@/modules/legal/components/legal-documents-reader";
import { useLegalAcceptance } from "@/modules/legal/hooks/use-legal-acceptance";
import { useLegalPromptOpen } from "@/modules/legal/hooks/use-legal-prompt-open";

function ignoreOpenChange() {
	// NOTE: nothing closes the prompt but the acceptance or signing out: Escape, the overlay and the close button do nothing
}

/** The dialog that asks the signed-in user to accept the legal documents in effect. It has no close button: the user accepts or signs out. */
export function LegalPromptDialog() {
	const isOpen = useLegalPromptOpen();
	const { terms, privacy, hasDocuments, hasRead, markAsRead, accept, isAccepting } = useLegalAcceptance();

	const documents = [terms, privacy].filter((document) => !!document);

	return (
		<Dialog open={isOpen && hasDocuments} onOpenChange={ignoreOpenChange} disablePointerDismissal>
			<Dialog.content hideCloseButton className="max-w-2xl">
				<Dialog.header>
					<Dialog.title>
						<RoundedIcon variant="warn">
							<ScrollTextIcon />
						</RoundedIcon>
						{m.legal_prompt_title()}
					</Dialog.title>
					<Dialog.description>{m.legal_prompt_description()}</Dialog.description>
				</Dialog.header>
				<LegalDocumentsReader documents={documents} onReachEnd={markAsRead} />
				<Dialog.footer>
					<SignOutButton variant="outline" raised />
					<Button raised disabled={!hasRead || isAccepting} onClick={accept}>
						{m.legal_accept_button()}
					</Button>
				</Dialog.footer>
			</Dialog.content>
		</Dialog>
	);
}
