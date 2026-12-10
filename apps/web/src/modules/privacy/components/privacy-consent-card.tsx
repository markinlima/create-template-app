import { Link } from "@tanstack/react-router";
import { CheckIcon, ShieldIcon, SlidersHorizontalIcon } from "lucide-react";
import { useState } from "react";

import { Button } from "@web/ui/button";
import { Card } from "@web/ui/card";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";
import { PrivacySwitches } from "@/modules/privacy/components/privacy-switches";
import type { PrivacyChoices } from "@/modules/privacy/types/privacy-choices";

const ACCEPT_ALL: PrivacyChoices = { anonymousMetrics: true, improveWithMyData: true };

interface PrivacyConsentCardProps {
	onAnswer: (choices: PrivacyChoices) => void;
}

/**
 * What the privacy question looks like, with its two ways out: accept everything, or customize, which starts with every switch on and
 * answers only on "Salvar escolhas". It saves nothing by itself: that is `PrivacyConsentPopup`.
 */
export function PrivacyConsentCard({ onAnswer }: PrivacyConsentCardProps) {
	const [isCustomizing, setIsCustomizing] = useState(false);
	const [choices, setChoices] = useState<PrivacyChoices>(ACCEPT_ALL);

	return (
		<Card className="border-primary/40 max-h-[calc(100svh-2rem)] gap-3 overflow-y-auto p-4 shadow-lg">
			<div className="flex items-center gap-2">
				<RoundedIcon>
					<ShieldIcon />
				</RoundedIcon>
				<h2 className="font-bold">{m.privacy_consent_title()}</h2>
			</div>
			<p className="text-muted-foreground text-sm">
				{m.privacy_consent_text()}{" "}
				<Link to={routes.PRIVACY_URL} className="text-primary font-semibold underline">
					{m.privacy_policy_link()}
				</Link>
			</p>
			{!!isCustomizing && <PrivacySwitches choices={choices} onChange={setChoices} />}
			<div className="flex flex-col gap-3">
				{isCustomizing ? (
					<Button raised onClick={() => onAnswer(choices)}>
						<CheckIcon />
						{m.privacy_save_choices()}
					</Button>
				) : (
					<>
						<Button raised onClick={() => onAnswer(ACCEPT_ALL)}>
							<CheckIcon />
							{m.privacy_accept_all()}
						</Button>
						<Button raised variant="outline" onClick={() => setIsCustomizing(true)}>
							<SlidersHorizontalIcon />
							{m.privacy_customize()}
						</Button>
					</>
				)}
			</div>
		</Card>
	);
}
