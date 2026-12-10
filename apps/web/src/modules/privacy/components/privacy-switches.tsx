import { m } from "@/gen/i18n/paraglide/messages";
import { PrivacySwitchRow } from "@/modules/privacy/components/privacy-switch-row";
import type { PrivacyChoices } from "@/modules/privacy/types/privacy-choices";

interface PrivacySwitchesProps {
	choices: PrivacyChoices;
	onChange: (choices: PrivacyChoices) => void;
}

/**
 * What the app does with the data of the user, as three switches. The first is only a notice: the essentials (the language and the anonymous
 * reports of errors) collect nothing about the user and keep the app working, so it is always on and can't be changed. The other two are
 * independent choices: the anonymous metrics (only the anonymous events of Umami) and the use of the data of the user (the id, the recording
 * and any feature that uses their data).
 * It only shows and reports the choices: the consent card keeps them until the user saves, the settings page saves them at once.
 */
export function PrivacySwitches({ choices, onChange }: PrivacySwitchesProps) {
	return (
		<div className="flex flex-col gap-4">
			<PrivacySwitchRow title={m.privacy_essential_title()} description={m.privacy_essential_description()} checked disabled />
			<PrivacySwitchRow
				title={m.privacy_metrics_title()}
				description={m.privacy_metrics_description()}
				checked={choices.anonymousMetrics}
				onCheckedChange={(checked) => onChange({ ...choices, anonymousMetrics: checked })}
			/>
			<PrivacySwitchRow
				title={m.privacy_my_data_title()}
				description={m.privacy_my_data_description()}
				checked={choices.improveWithMyData}
				onCheckedChange={(checked) => onChange({ ...choices, improveWithMyData: checked })}
			/>
		</div>
	);
}
