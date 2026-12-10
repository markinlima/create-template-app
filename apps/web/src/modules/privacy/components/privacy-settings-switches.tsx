import { PrivacySwitches } from "@/modules/privacy/components/privacy-switches";
import { usePrivacyChoices } from "@/modules/privacy/hooks/use-privacy-choices";

/** The switches of the settings page: they show the saved choices and save every change at once. */
export function PrivacySettingsSwitches() {
	const { choices, setChoices } = usePrivacyChoices();

	return <PrivacySwitches choices={choices} onChange={setChoices} />;
}
