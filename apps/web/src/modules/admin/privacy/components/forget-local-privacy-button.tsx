import { EraserIcon } from "lucide-react";

import { Button } from "@web/ui/button";

import { m } from "@/gen/i18n/paraglide/messages";
import { usePrivacyStore } from "@/modules/privacy/stores/privacy-store";

/** Forgets the answer of this browser. Signed in, the sync takes the server's answer back; to see the question again, forget it on both sides. */
export function ForgetLocalPrivacyButton() {
	return (
		<Button variant="outline" size="sm" raised onClick={() => usePrivacyStore.getState().forget()}>
			<EraserIcon />
			{m.admin_privacy_forget()}
		</Button>
	);
}
