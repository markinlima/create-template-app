import { m } from "@/gen/i18n/paraglide/messages";
import { LegalMarkdown } from "@/modules/legal/components/legal-markdown";

interface LegalEditorPreviewProps {
	title: string;
	content: string;
}

/** The document as the user will read it, drawn like a sheet of paper and updated as the text is typed. */
export function LegalEditorPreview({ title, content }: LegalEditorPreviewProps) {
	const isEmpty = !title.trim() && !content.trim();

	return (
		<div className="bg-muted/40 flex min-h-0 flex-col">
			<div className="text-muted-foreground flex items-center gap-2 border-b px-6 py-2 text-xs font-semibold">
				<span aria-hidden className="bg-primary size-2 rounded-full" />
				{m.admin_legal_live_preview()}
			</div>
			<div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-8">
				<article aria-live="polite" className="bg-card mx-auto min-h-full max-w-2xl rounded-lg border p-6 shadow-lg md:p-10">
					{isEmpty ? (
						<p className="text-muted-foreground text-sm">{m.admin_legal_live_preview_empty()}</p>
					) : (
						<>
							{!!title.trim() && <h1 className="mb-6 text-3xl font-bold">{title}</h1>}
							<LegalMarkdown>{content}</LegalMarkdown>
						</>
					)}
				</article>
			</div>
		</div>
	);
}
