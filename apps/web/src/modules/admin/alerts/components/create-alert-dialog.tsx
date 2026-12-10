import { BellPlusIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Dialog } from "@web/ui/dialog";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { m } from "@/gen/i18n/paraglide/messages";
import { CreateAlertForm } from "@/modules/admin/alerts/components/create-alert-form";

/** The button that opens the form of a new alert. */
export function CreateAlertDialog() {
	const [isOpen, setIsOpen] = useState(false);

	return (
		<Dialog open={isOpen} onOpenChange={setIsOpen}>
			<Dialog.trigger
				render={
					<Button raised>
						<PlusIcon />
						{m.admin_alerts_new()}
					</Button>
				}
			/>
			<Dialog.content className="max-w-2xl">
				<Dialog.header>
					<Dialog.title>
						<RoundedIcon>
							<BellPlusIcon />
						</RoundedIcon>
						{m.admin_alerts_new()}
					</Dialog.title>
					<Dialog.description>{m.admin_alerts_new_description()}</Dialog.description>
				</Dialog.header>
				<CreateAlertForm onDone={() => setIsOpen(false)} />
			</Dialog.content>
		</Dialog>
	);
}
