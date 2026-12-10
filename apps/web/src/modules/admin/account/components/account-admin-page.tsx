import { UserRoundXIcon } from "lucide-react";
import { useState } from "react";

import { Callout } from "@web/ui/callout";
import { Card } from "@web/ui/card";

import { m } from "@/gen/i18n/paraglide/messages";
import { DeleteAccountForm } from "@/modules/admin/account/components/delete-account-form";
import { RequestAccountDeletionButton } from "@/modules/admin/account/components/request-account-deletion-button";
import { AdminPage } from "@/modules/admin/layout/components/admin-page";

/** The page of the deletion of the account: ask for the code, confirm with it, and see that signing in again cancels it. */
export function AccountAdminPage() {
	const [wasRequested, setWasRequested] = useState(false);

	return (
		<AdminPage title={m.admin_section_account_label()} description={m.admin_account_description()} icon={UserRoundXIcon}>
			<Callout variant="warning">
				<p>{m.admin_account_warning()}</p>
			</Callout>
			<Card className="gap-4 p-4">
				<h2 className="font-bold">{m.admin_account_step_request()}</h2>
				<p className="text-muted-foreground text-sm">{m.admin_account_step_request_text()}</p>
				<div>
					<RequestAccountDeletionButton onRequested={() => setWasRequested(true)} />
				</div>
			</Card>
			{!!wasRequested && (
				<Card className="gap-4 p-4">
					<h2 className="font-bold">{m.admin_account_step_confirm()}</h2>
					<DeleteAccountForm />
				</Card>
			)}
		</AdminPage>
	);
}
