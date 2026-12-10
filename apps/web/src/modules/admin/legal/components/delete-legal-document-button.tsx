import { Trash2Icon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";

import { useDeleteLegalDocument } from "@/gen/api/hooks/useDeleteLegalDocument";
import { m } from "@/gen/i18n/paraglide/messages";

interface DeleteLegalDocumentButtonProps {
	id: string;
	title: string;
}

/** Deletes a document after a confirmation. The API refuses a version in effect or one users already accepted, and says why. */
export function DeleteLegalDocumentButton({ id, title }: DeleteLegalDocumentButtonProps) {
	const [isOpen, setIsOpen] = useState(false);
	const { mutate: remove } = useDeleteLegalDocument();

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
				{m.admin_legal_delete_confirm_prefix()} <strong>{title}</strong>
				{m.admin_legal_delete_confirm_suffix()}
			</p>
		</Dialog.presets.confirmation>
	);
}
