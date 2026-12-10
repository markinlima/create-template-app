import { Link } from "@tanstack/react-router";

import { Checkbox } from "@web/ui/checkbox";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";

interface LegalConsentCheckboxProps {
	checked: boolean;
	onCheckedChange: (checked: boolean) => void;
}

/** The box a person ticks at sign-up to accept the terms of use and the privacy policy, each linked to its page in a new tab. Never ticked by default. */
export function LegalConsentCheckbox({ checked, onCheckedChange }: LegalConsentCheckboxProps) {
	return (
		<label className="flex items-start gap-2 text-sm">
			<Checkbox checked={checked} onCheckedChange={onCheckedChange} />
			<span>
				{m.legal_consent_prefix()}{" "}
				<Link to={routes.TERMS_URL} target="_blank" className="text-foreground underline">
					{m.legal_terms_link()}
				</Link>{" "}
				{m.legal_consent_and()}{" "}
				<Link to={routes.PRIVACY_URL} target="_blank" className="text-foreground underline">
					{m.legal_privacy_link()}
				</Link>
				.
			</span>
		</label>
	);
}
