import { Field } from "@web/form";

import { m } from "@/gen/i18n/paraglide/messages";
import { alertImportanceLabels, alertLocaleLabels, alertVariantLabels } from "@/modules/admin/alerts/constants/alert-labels";
import { getDefaultAlertValues } from "@/modules/admin/alerts/utils/get-default-alert-values";
import { withForm } from "@/modules/form/lib/app-form";

function toOptions(labels: Record<string, string>) {
	return Object.entries(labels).map(([value, label]) => ({ value, label }));
}

const localeOptions = toOptions(alertLocaleLabels);
const importanceOptions = toOptions(alertImportanceLabels);
const variantOptions = toOptions(alertVariantLabels);

/** The fields shared by the forms that create and edit an alert. The forms bring their own request and cache. */
export const AlertFields = withForm({
	defaultValues: getDefaultAlertValues(),
	render: function Render({ form }) {
		return (
			<>
				<div className="grid gap-4 sm:grid-cols-3">
					<form.AppField name="locale">
						{(field) => (
							<Field>
								<Field.label>{m.admin_alerts_field_locale()}</Field.label>
								<field.SelectField options={localeOptions} />
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="variant">
						{(field) => (
							<Field>
								<Field.label>{m.admin_alerts_field_variant()}</Field.label>
								<field.SelectField options={variantOptions} />
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="importance">
						{(field) => (
							<Field>
								<Field.label>{m.admin_alerts_field_importance()}</Field.label>
								<field.SelectField options={importanceOptions} />
								<Field.error />
							</Field>
						)}
					</form.AppField>
				</div>
				<form.AppField name="title">
					{(field) => (
						<Field>
							<Field.label>{m.admin_alerts_field_title()}</Field.label>
							<field.TextField placeholder={m.admin_alerts_field_title_placeholder()} />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<form.AppField name="body">
					{(field) => (
						<Field>
							<Field.label>{m.admin_alerts_field_body()}</Field.label>
							<field.TextareaField rows={5} placeholder={m.admin_alerts_field_body_placeholder()} />
							<Field.error />
						</Field>
					)}
				</form.AppField>
				<div className="grid gap-4 sm:grid-cols-2">
					<form.AppField name="startsAt">
						{(field) => (
							<Field>
								<Field.label>{m.admin_alerts_field_starts()}</Field.label>
								<field.TextField type="datetime-local" />
								<Field.description>{m.admin_alerts_field_starts_hint()}</Field.description>
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="endsAt">
						{(field) => (
							<Field>
								<Field.label>{m.admin_alerts_field_ends()}</Field.label>
								<field.TextField type="datetime-local" />
								<Field.description>{m.admin_alerts_field_ends_hint()}</Field.description>
								<Field.error />
							</Field>
						)}
					</form.AppField>
				</div>
			</>
		);
	},
});
