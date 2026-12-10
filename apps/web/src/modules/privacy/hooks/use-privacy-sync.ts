import { useEffect } from "react";

import { useGetSession } from "@/gen/api/hooks/useGetSession";
import { useSavePrivacyConsent } from "@/gen/api/hooks/useSavePrivacyConsent";
import { SESSION_STALE_TIME_IN_MS } from "@/modules/auth/constants/session-stale-time";
import { usePrivacyChoices } from "@/modules/privacy/hooks/use-privacy-choices";
import { usePrivacyStore } from "@/modules/privacy/stores/privacy-store";
import { decidePrivacySync } from "@/modules/privacy/utils/decide-privacy-sync";

/**
 * Keeps the answer about the data of this browser and the one of the server (the other devices of the signed-in user) the same: the most
 * recent wins (see `decidePrivacySync`). It sends this browser's answer when it is newer, and takes the server's when it is.
 */
export function usePrivacySync() {
	const { choices, consent } = usePrivacyChoices();
	const { mutate: save, isPending } = useSavePrivacyConsent();
	const { data: server } = useGetSession({
		query: { staleTime: SESSION_STALE_TIME_IN_MS, select: (response) => response.session?.privacy ?? null },
	});

	useEffect(() => {
		// NOTE: undefined is the session still loading: nothing to compare with yet
		if (server === undefined || isPending) {
			return;
		}

		const action = decidePrivacySync({ local: { choices, consent }, server });

		if (action === "pull" && server) {
			usePrivacyStore.getState().applyServerConsent(server);
		}

		if (action === "push" && consent) {
			save({ data: { consentVersion: consent.consentVersion, choices, source: consent.source } });
		}
	}, [choices, consent, server, isPending, save]);
}
