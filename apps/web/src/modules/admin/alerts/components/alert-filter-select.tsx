import { Select } from "@web/ui/select";

interface AlertFilterSelectProps {
	label: string;
	value: string;
	options: { value: string; label: string }[];
	onValueChange: (value: string) => void;
}

/** One select of the filters, with its label above it. */
export function AlertFilterSelect({ label, value, options, onValueChange }: AlertFilterSelectProps) {
	return (
		<div className="flex min-w-36 flex-1 flex-col gap-1">
			<span className="text-muted-foreground text-xs font-semibold">{label}</span>
			<Select items={options} value={value} onValueChange={(next) => next !== null && onValueChange(next)}>
				<Select.trigger aria-label={label} className="w-full cursor-pointer">
					<Select.value />
				</Select.trigger>
				<Select.content>
					{options.map((option) => (
						<Select.item key={option.value} value={option.value} className="cursor-pointer">
							{option.label}
						</Select.item>
					))}
				</Select.content>
			</Select>
		</div>
	);
}
