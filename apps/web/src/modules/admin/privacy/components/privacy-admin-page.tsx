import { CookieIcon } from "lucide-react";

import { Card } from "@web/ui/card";

import { m } from "@/gen/i18n/paraglide/messages";
import { AdminPage } from "@/modules/admin/layout/components/admin-page";
import { ForgetLocalPrivacyButton } from "@/modules/admin/privacy/components/forget-local-privacy-button";
import { PrivacyAnswerCard } from "@/modules/admin/privacy/components/privacy-answer-card";
import { useServerPrivacy } from "@/modules/admin/privacy/hooks/use-server-privacy";
import { PrivacySettingsSwitches } from "@/modules/privacy/components/privacy-settings-switches";
import { usePrivacyChoices } from "@/modules/privacy/hooks/use-privacy-choices";

/** The page of the privacy choices: change them, and see what the browser and the server each know and how they stay equal. */
export function PrivacyAdminPage() {
	const { choices, consent } = usePrivacyChoices();
	const server = useServerPrivacy();

	return (
		<AdminPage title={m.admin_section_privacy_label()} description={m.admin_privacy_description()} icon={CookieIcon}>
			<Card className="gap-4 p-4">
				<h2 className="font-bold">{m.admin_privacy_your_choices()}</h2>
				<PrivacySettingsSwitches />
			</Card>
			<div className="grid gap-4 md:grid-cols-2">
				<PrivacyAnswerCard
					title={m.admin_privacy_browser_title()}
					description={m.admin_privacy_browser_description()}
					answer={consent && { ...consent, choices }}
				>
					<ForgetLocalPrivacyButton />
				</PrivacyAnswerCard>
				<PrivacyAnswerCard
					title={m.admin_privacy_server_title()}
					description={m.admin_privacy_server_description()}
					answer={server ?? null}
				/>
			</div>
		</AdminPage>
	);
}
