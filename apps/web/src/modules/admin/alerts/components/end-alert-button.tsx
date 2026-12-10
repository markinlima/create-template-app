import { CircleStopIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";

import { useUpdateAlert } from "@/gen/api/hooks/useUpdateAlert";
import { m } from "@/gen/i18n/paraglide/messages";

interface EndAlertButtonProps {
	id: string;
	title: string;
}

/** Ends a published alert now. Its end is the one field a published alert still accepts. */
export function EndAlertButton({ id, title }: EndAlertButtonProps) {
	const [isOpen, setIsOpen] = useState(false);
	const { mutate: update } = useUpdateAlert();

	return (
		<Dialog.presets.confirmation
			open={isOpen}
			onOpenChange={setIsOpen}
			dialogTrigger={() => (
				<Button variant="outline" size="sm" raised onClick={() => setIsOpen(true)}>
					<CircleStopIcon />
					{m.admin_alerts_end_now()}
				</Button>
			)}
			confirmButtonLabel={m.admin_alerts_end()}
			confirmButtonIcon={CircleStopIcon}
			onClickConfirm={() => update({ id, data: { endsAt: new Date().toISOString() } })}
		>
			<p>
				{m.admin_alerts_end_confirm_prefix()} <strong>{title}</strong> {m.admin_alerts_end_confirm_suffix()}
			</p>
		</Dialog.presets.confirmation>
	);
}
