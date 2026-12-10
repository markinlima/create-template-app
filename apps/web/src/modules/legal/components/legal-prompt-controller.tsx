import { useEffect } from "react";

import { LegalPromptDialog } from "@/modules/legal/components/legal-prompt-dialog";
import { useLegalSession } from "@/modules/legal/hooks/use-legal-session";
import { useLegalPromptStore } from "@/modules/legal/stores/legal-prompt-store";

/** Opens the legal prompt while the signed-in user has something to accept, and closes it once they have. Sits once, in the private area. */
export function LegalPromptController() {
	const accepted = useLegalSession()?.accepted ?? true;

	useEffect(() => {
		useLegalPromptStore.getState().setOpen(!accepted);
	}, [accepted]);

	return <LegalPromptDialog />;
}
