import { useId } from "react";

import { Switch } from "@web/ui/switch";

interface PrivacySwitchRowProps {
	title: string;
	description: string;
	checked: boolean;
	onCheckedChange?: (checked: boolean) => void;
	/** The switch can't be changed. */
	disabled?: boolean;
}

/** A choice of the user about their data: what it is, what it does, and the switch. */
export function PrivacySwitchRow({ title, description, checked, onCheckedChange, disabled }: PrivacySwitchRowProps) {
	const id = useId();

	return (
		<div className="flex items-start justify-between gap-4">
			<label htmlFor={id} className="flex cursor-pointer flex-col gap-0.5">
				<span className="text-sm font-semibold">{title}</span>
				<span className="text-muted-foreground text-xs">{description}</span>
			</label>
			<Switch id={id} checked={checked} disabled={disabled} onCheckedChange={onCheckedChange} />
		</div>
	);
}
