import { useNavigate } from "@tanstack/react-router";

import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { SignOutButton } from "@/modules/auth/components/sign-out-button";
import { LegalDocumentsReader } from "@/modules/legal/components/legal-documents-reader";
import { useLegalAcceptance } from "@/modules/legal/hooks/use-legal-acceptance";

/** The page the user is sent to when the time to accept ran out: the documents, and the choice to accept and go on to the app, or to sign out. */
export function LegalAcceptPage() {
	const navigate = useNavigate();
	const { terms, privacy, hasRead, markAsRead, accept, isAccepting, isPending } = useLegalAcceptance();

	const documents = [terms, privacy].filter((document) => !!document);

	async function handleAcceptClick() {
		if (await accept()) {
			await navigate({ to: routes.DEFAULT_AUTHENTICATED_URL });
		}
	}

	return (
		<main className="mx-auto flex min-h-svh w-full max-w-3xl flex-col justify-center gap-6 p-4">
			<header className="space-y-2">
				<h1 className="text-2xl font-bold">{m.legal_accept_page_title()}</h1>
				<p className="text-muted-foreground">{m.legal_accept_page_description()}</p>
			</header>
			{isPending ? <p>{m.legal_loading()}</p> : <LegalDocumentsReader documents={documents} onReachEnd={markAsRead} />}
			<div className="flex justify-end gap-2">
				<SignOutButton variant="outline" raised />
				<Button raised disabled={!hasRead || isAccepting} onClick={handleAcceptClick}>
					{m.legal_accept_button()}
				</Button>
			</div>
		</main>
	);
}
