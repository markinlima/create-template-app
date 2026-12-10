import type { ManagedAlertModel } from "@shared/routes/models";
import { Can } from "@web/authorization";
import { Badge } from "@web/ui/badge";
import { Card } from "@web/ui/card";
import { Checkbox } from "@web/ui/checkbox";

import { m } from "@/gen/i18n/paraglide/messages";
import { DeleteAlertButton } from "@/modules/admin/alerts/components/delete-alert-button";
import { EditAlertDialog } from "@/modules/admin/alerts/components/edit-alert-dialog";
import { EndAlertButton } from "@/modules/admin/alerts/components/end-alert-button";
import { alertImportanceLabels, alertLocaleLabels, alertVariantLabels } from "@/modules/admin/alerts/constants/alert-labels";
import { alertPhaseLabels } from "@/modules/admin/alerts/constants/alert-phase-labels";
import { getAlertPhase } from "@/modules/admin/alerts/utils/get-alert-phase";
import { formatDateTime } from "@/utils/format-date-time";

interface AlertRowProps {
	alert: ManagedAlertModel;
	isSelected: boolean;
	onSelectedChange: (id: string, isSelected: boolean) => void;
}

/** An alert of the list: what it says, when it runs and the actions its state allows. A draft can be selected to be published with others. */
export function AlertRow({ alert, isSelected, onSelectedChange }: AlertRowProps) {
	const phase = getAlertPhase(alert);
	const isDraft = alert.status === "draft";

	return (
		<Card className="gap-3 p-4">
			<div className="flex items-start gap-3">
				{!!isDraft && (
					<Checkbox
						aria-label={m.admin_alerts_select({ title: alert.content.title })}
						checked={isSelected}
						onCheckedChange={(checked) => onSelectedChange(alert.id, checked === true)}
					/>
				)}
				<div className="min-w-0 flex-1 space-y-2">
					<div className="flex flex-wrap items-center gap-2">
						<Badge variant={phase.variant}>{alertPhaseLabels[phase.key]}</Badge>
						<Badge>{alertLocaleLabels[alert.locale]}</Badge>
						<Badge>{alertVariantLabels[alert.content.variant ?? "info"]}</Badge>
					</div>
					<h2 className="font-bold">{alert.content.title}</h2>
					<p className="text-muted-foreground line-clamp-2 text-sm">{alert.content.body}</p>
					<p className="text-muted-foreground text-xs">{alertImportanceLabels[alert.content.importance]}</p>
				</div>
			</div>
			<dl className="text-muted-foreground grid gap-x-6 gap-y-1 text-xs sm:grid-cols-3">
				<div>
					<dt className="font-semibold">{m.admin_alerts_starts()}</dt>
					<dd>{alert.startsAt ? formatDateTime(alert.startsAt) : m.admin_alerts_starts_on_publish()}</dd>
				</div>
				<div>
					<dt className="font-semibold">{m.admin_alerts_ends()}</dt>
					<dd>{formatDateTime(alert.endsAt)}</dd>
				</div>
				<div>
					<dt className="font-semibold">{m.admin_alerts_published_at()}</dt>
					<dd>{formatDateTime(alert.publishedAt)}</dd>
				</div>
			</dl>
			<div className="flex flex-wrap justify-end gap-2">
				<Can I="update" a="Alert">
					{isDraft ? <EditAlertDialog alert={alert} /> : phase.isActive && <EndAlertButton id={alert.id} title={alert.content.title} />}
				</Can>
				<Can I="delete" a="Alert">
					<DeleteAlertButton id={alert.id} title={alert.content.title} />
				</Can>
			</div>
		</Card>
	);
}
