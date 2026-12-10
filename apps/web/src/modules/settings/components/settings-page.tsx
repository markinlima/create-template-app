import { m } from "@/gen/i18n/paraglide/messages";
import { LanguageSetting } from "@/modules/lang/components/language-setting";
import { PrivacySettingsSwitches } from "@/modules/privacy/components/privacy-settings-switches";
import { ReducedMotionSetting } from "@/modules/settings/components/reduced-motion-setting";

/**
 * The settings page. Each setting is one row inside the list: add a new one here, next to the others.
 * FIXME: Placeholder page. Group the settings in sections when there are more of them.
 */
export function SettingsPage() {
	return (
		<section className="page-container">
			<h1 className="text-3xl font-bold">{m.settings_title()}</h1>
			<div className="flex flex-col gap-6">
				<ReducedMotionSetting />
				<LanguageSetting />
			</div>
			<h2 className="text-xl font-bold">{m.privacy_settings_title()}</h2>
			<PrivacySettingsSwitches />
		</section>
	);
}
