import { MailIcon } from "lucide-react";

import { Button } from "@web/ui/button";

import { useRequestAccountDeletion } from "@/gen/api/hooks/useRequestAccountDeletion";
import { m } from "@/gen/i18n/paraglide/messages";

interface RequestAccountDeletionButtonProps {
	onRequested: () => void;
}

/** Asks the API to e-mail the code that confirms the deletion. Without an e-mail provider the code is printed in the console of the API. */
export function RequestAccountDeletionButton({ onRequested }: RequestAccountDeletionButtonProps) {
	const { mutate: request, isPending } = useRequestAccountDeletion();

	return (
		<Button variant="outline" raised disabled={isPending} onClick={() => request(undefined, { onSuccess: onRequested })}>
			<MailIcon />
			{m.admin_account_send_code()}
		</Button>
	);
}
