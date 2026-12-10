import { PencilIcon } from "lucide-react";
import { useState } from "react";

import type { ManagedAlertModel } from "@shared/routes/models";
import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { m } from "@/gen/i18n/paraglide/messages";
import { EditAlertForm } from "@/modules/admin/alerts/components/edit-alert-form";
import { toAlertValues } from "@/modules/admin/alerts/utils/to-alert-values";

interface EditAlertDialogProps {
	alert: ManagedAlertModel;
}

/** The button that opens the form to edit a draft. */
export function EditAlertDialog({ alert }: EditAlertDialogProps) {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<Dialog.trigger
				render={
					<Button variant="outline" size="sm" raised>
						<PencilIcon />
						{m.common_edit()}
					</Button>
				}
			/>
			<Dialog.content className="max-w-2xl">
				<Dialog.header>
					<Dialog.title>
						<RoundedIcon>
							<PencilIcon />
						</RoundedIcon>
						{m.admin_alerts_edit_draft()}
					</Dialog.title>
					<Dialog.description>{m.admin_alerts_edit_description()}</Dialog.description>
				</Dialog.header>
				<EditAlertForm id={alert.id} initialValues={toAlertValues(alert)} onDone={() => setIsOpen(false)} />
			</Dialog.content>
		</Dialog>
	);
}
