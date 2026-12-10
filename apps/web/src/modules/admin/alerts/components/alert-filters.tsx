import { SearchIcon, XIcon } from "lucide-react";

import { Button } from "@web/ui/button";
import { Card } from "@web/ui/card";
import { Input } from "@web/ui/input";

import { m } from "@/gen/i18n/paraglide/messages";
import { AlertFilterSelect } from "@/modules/admin/alerts/components/alert-filter-select";
import { alertImportanceLabels, alertLocaleLabels, alertVariantLabels } from "@/modules/admin/alerts/constants/alert-labels";
import { alertPhaseLabels } from "@/modules/admin/alerts/constants/alert-phase-labels";
import { emptyAlertFilters } from "@/modules/admin/alerts/constants/empty-alert-filters";
import { ALL_FILTER_VALUE, type AlertFiltersValues } from "@/modules/admin/alerts/types/alert-filters-values";

function toOptions(allLabel: string, labels: Record<string, string>) {
	return [{ value: ALL_FILTER_VALUE, label: allLabel }, ...Object.entries(labels).map(([value, label]) => ({ value, label }))];
}

const phaseOptions = toOptions(m.admin_alerts_filter_all_feminine(), alertPhaseLabels);
const localeOptions = toOptions(m.admin_alerts_filter_all_masculine(), alertLocaleLabels);
const importanceOptions = toOptions(m.admin_alerts_filter_all_feminine(), alertImportanceLabels);
const variantOptions = toOptions(m.admin_alerts_filter_all_masculine(), alertVariantLabels);

interface AlertFiltersProps {
	values: AlertFiltersValues;
	onChange: (values: AlertFiltersValues) => void;
}

/** The filters of the list of alerts: the title to search for, the phase, the language, the importance and the type. */
export function AlertFilters({ values, onChange }: AlertFiltersProps) {
	const hasFilter = JSON.stringify(values) !== JSON.stringify(emptyAlertFilters);

	function setField(field: keyof AlertFiltersValues, value: string) {
		onChange({ ...values, [field]: value });
	}

	return (
		<Card className="gap-3 p-4">
			<div className="relative">
				<SearchIcon className="text-muted-foreground pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2" />
				<Input
					type="search"
					aria-label={m.admin_alerts_filter_search()}
					placeholder={m.admin_alerts_filter_search()}
					className="pl-9"
					value={values.search}
					onChange={(event) => setField("search", event.target.value)}
				/>
			</div>
			<div className="flex flex-wrap items-end gap-3">
				<AlertFilterSelect
					label={m.admin_alerts_filter_phase()}
					value={values.phase}
					options={phaseOptions}
					onValueChange={(value) => setField("phase", value)}
				/>
				<AlertFilterSelect
					label={m.admin_alerts_filter_locale()}
					value={values.locale}
					options={localeOptions}
					onValueChange={(value) => setField("locale", value)}
				/>
				<AlertFilterSelect
					label={m.admin_alerts_filter_importance()}
					value={values.importance}
					options={importanceOptions}
					onValueChange={(value) => setField("importance", value)}
				/>
				<AlertFilterSelect
					label={m.admin_alerts_filter_variant()}
					value={values.variant}
					options={variantOptions}
					onValueChange={(value) => setField("variant", value)}
				/>
				{!!hasFilter && (
					<Button variant="outline" raised onClick={() => onChange(emptyAlertFilters)}>
						<XIcon />
						{m.admin_alerts_filter_clear()}
					</Button>
				)}
			</div>
		</Card>
	);
}
