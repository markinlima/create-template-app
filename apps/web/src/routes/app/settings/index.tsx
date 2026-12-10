import { createFileRoute } from "@tanstack/react-router";

import { m } from "@/gen/i18n/paraglide/messages";
import { SettingsPage } from "@/modules/settings/components/settings-page";

export const Route = createFileRoute("/app/settings/")({
	head: () => ({ meta: [{ title: m.settings_title() }] }),
	component: SettingsPage,
});
