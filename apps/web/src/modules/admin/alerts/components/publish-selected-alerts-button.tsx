import { SendIcon } from "lucide-react";

import { Button } from "@web/ui/button";

import { usePublishAlerts } from "@/gen/api/hooks/usePublishAlerts";
import { m } from "@/gen/i18n/paraglide/messages";

interface PublishSelectedAlertsButtonProps {
	ids: string[];
	onPublished: () => void;
}

/** Publishes the selected drafts in one request: all or none. The API says which ones are wrong when it refuses. */
export function PublishSelectedAlertsButton({ ids, onPublished }: PublishSelectedAlertsButtonProps) {
	const { mutate: publish, isPending } = usePublishAlerts();

	return (
		<Button raised disabled={ids.length === 0 || isPending} onClick={() => publish({ data: { ids } }, { onSuccess: onPublished })}>
			<SendIcon />
			{m.admin_alerts_publish_selected({ count: ids.length })}
		</Button>
	);
}
