import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";

import { useDeleteAlert } from "@/gen/api/hooks/useDeleteAlert";
import { m } from "@/gen/i18n/paraglide/messages";

interface DeleteAlertButtonProps {
	id: string;
	title: string;
}

/** Deletes an alert after a confirmation, for one created by mistake. */
export function DeleteAlertButton({ id, title }: DeleteAlertButtonProps) {
	const [isOpen, setIsOpen] = useState(false);
	const { mutate: remove } = useDeleteAlert();

	return (
		<Dialog.presets.confirmation
			open={isOpen}
			onOpenChange={setIsOpen}
			dialogTrigger={() => (
				<Button variant="destructive" size="sm" raised onClick={() => setIsOpen(true)}>
					<Trash2Icon />
					{m.admin_alerts_delete()}
				</Button>
			)}
			confirmButtonVariant="destructive"
			confirmButtonLabel={m.admin_alerts_delete()}
			confirmButtonIcon={Trash2Icon}
			onClickConfirm={() => remove({ id })}
		>
			<p>
				{m.admin_alerts_delete_confirm_prefix()} <strong>{title}</strong>
				{m.admin_alerts_delete_confirm_suffix()}
			</p>
		</Dialog.presets.confirmation>
	);
}
