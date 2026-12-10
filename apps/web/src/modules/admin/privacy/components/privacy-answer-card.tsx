import type { ReactNode } from "react";

import { Badge } from "@web/ui/badge";
import { Card } from "@web/ui/card";

import { m } from "@/gen/i18n/paraglide/messages";
import { formatDateTime } from "@/utils/format-date-time";

interface PrivacyAnswerCardProps {
	title: string;
	description: string;
	/** `null` while there is no answer on that side. */
	answer: {
		consentVersion: number;
		answeredAt: string;
		source: string;
		choices: { anonymousMetrics: boolean; improveWithMyData: boolean };
	} | null;
	children?: ReactNode;
}

function yesOrNo(value: boolean) {
	return value ? m.admin_privacy_yes() : m.admin_privacy_no();
}

/** One side of the sync: what the browser or the server knows about the answer of the user, with the date and where it was given. */
export function PrivacyAnswerCard({ title, description, answer, children }: PrivacyAnswerCardProps) {
	return (
		<Card className="gap-3 p-4">
			<div>
				<h2 className="font-bold">{title}</h2>
				<p className="text-muted-foreground text-xs">{description}</p>
			</div>
			{answer ? (
				<dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm">
					<dt className="text-muted-foreground">{m.admin_privacy_metrics()}</dt>
					<dd>{yesOrNo(answer.choices.anonymousMetrics)}</dd>
					<dt className="text-muted-foreground">{m.admin_privacy_my_data()}</dt>
					<dd>{yesOrNo(answer.choices.improveWithMyData)}</dd>
					<dt className="text-muted-foreground">{m.admin_privacy_answered_at()}</dt>
					<dd>{formatDateTime(answer.answeredAt)}</dd>
					<dt className="text-muted-foreground">{m.admin_privacy_source()}</dt>
					<dd>
						<Badge>{answer.source === "banner" ? m.admin_privacy_source_banner() : m.admin_privacy_source_settings()}</Badge>
					</dd>
					<dt className="text-muted-foreground">{m.admin_privacy_version()}</dt>
					<dd>{answer.consentVersion}</dd>
				</dl>
			) : (
				<p className="text-muted-foreground text-sm">{m.admin_privacy_no_answer()}</p>
			)}
			{children}
		</Card>
	);
}
