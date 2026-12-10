import { Field } from "@web/form";

import { m } from "@/gen/i18n/paraglide/messages";
import { LegalEditorPreview } from "@/modules/admin/legal/components/editor/legal-editor-preview";
import { LegalKindToggle } from "@/modules/admin/legal/components/editor/legal-kind-toggle";
import { emptyLegalDocumentValues } from "@/modules/admin/legal/constants/empty-legal-document-values";
import { withForm } from "@/modules/form/lib/app-form";

interface LegalEditorFieldsProps {
	isKindLocked?: boolean;
}

/**
 * The body of the editor: the writing pane on the left and the live preview on the right. Where there is no room for two columns the
 * preview goes below, and each pane scrolls on its own.
 */
export const LegalEditorFields = withForm({
	defaultValues: emptyLegalDocumentValues,
	props: {} as LegalEditorFieldsProps,
	render: function Render({ form, isKindLocked }) {
		return (
			<div className="grid min-h-0 flex-1 grid-cols-1 grid-rows-[minmax(0,1fr)_minmax(0,1fr)] divide-y lg:grid-cols-2 lg:grid-rows-1 lg:divide-x lg:divide-y-0">
				<div className="flex min-h-0 flex-col gap-5 overflow-y-auto p-4 md:p-8">
					<form.AppField name="kind">
						{(field) => (
							<Field>
								<Field.label>{m.admin_legal_field_document()}</Field.label>
								<LegalKindToggle value={field.state.value} onChange={field.handleChange} disabled={isKindLocked} />
								{!!isKindLocked && <Field.description>{m.admin_legal_kind_locked()}</Field.description>}
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="title">
						{(field) => (
							<Field>
								<Field.label>{m.admin_legal_field_title()}</Field.label>
								<field.TextField placeholder={m.admin_legal_field_title_placeholder()} className="h-12 text-xl font-bold" />
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="content">
						{(field) => (
							<Field>
								<Field.label>{m.admin_legal_field_content()}</Field.label>
								<field.TextareaField
									placeholder={m.admin_legal_field_content_placeholder()}
									className="field-sizing-content h-auto min-h-80 font-mono text-sm leading-relaxed"
								/>
								<Field.error />
							</Field>
						)}
					</form.AppField>
					<form.AppField name="requiresAcceptance">
						{(field) => (
							<Field>
								<field.CheckboxField>{m.admin_legal_field_requires_acceptance()}</field.CheckboxField>
								<Field.error />
							</Field>
						)}
					</form.AppField>
				</div>
				<form.Subscribe selector={(state) => ({ title: state.values.title, content: state.values.content })}>
					{({ title, content }) => <LegalEditorPreview title={title} content={content} />}
				</form.Subscribe>
			</div>
		);
	},
});
