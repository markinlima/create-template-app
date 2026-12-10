import type { LegalKind } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";
import { legalKindLabels } from "@/modules/admin/legal/constants/legal-kind-labels";

interface LegalKindToggleProps {
	value: LegalKind;
	onChange: (kind: LegalKind) => void;
	/** The kind of an existing document can't change: it is its line of versions. */
	disabled?: boolean;
}

/** Picks the kind of the document with two large pills, so the choice is seen and not hidden in a dropdown. */
export function LegalKindToggle({ value, onChange, disabled }: LegalKindToggleProps) {
	return (
		<fieldset className="bg-muted inline-flex rounded-full p-1">
			<legend className="sr-only">{m.admin_legal_kind_legend()}</legend>
			{(Object.keys(legalKindLabels) as LegalKind[]).map((kind) => (
				<button
					key={kind}
					type="button"
					aria-pressed={value === kind}
					disabled={disabled}
					onClick={() => onChange(kind)}
					className="text-muted-foreground aria-pressed:bg-primary aria-pressed:text-primary-foreground cursor-pointer rounded-full px-4 py-1.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60"
				>
					{legalKindLabels[kind]}
				</button>
			))}
		</fieldset>
	);
}
