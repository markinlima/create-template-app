import { useEffect, useRef } from "react";

import type { LegalDocumentModel } from "@shared/routes/models";

import { m } from "@/gen/i18n/paraglide/messages";
import { LegalMarkdown } from "@/modules/legal/components/legal-markdown";

interface LegalDocumentsReaderProps {
	documents: LegalDocumentModel[];
	/** Called once the user scrolled to the end of the text, or when it fits without scrolling. */
	onReachEnd: () => void;
}

const END_TOLERANCE_IN_PX = 8;

/** The documents one after the other in a box that scrolls: the acceptance is released only when the user reaches the end. */
export function LegalDocumentsReader({ documents, onReachEnd }: LegalDocumentsReaderProps) {
	const boxRef = useRef<HTMLDivElement>(null);

	function checkEnd() {
		const box = boxRef.current;

		if (box && box.scrollTop + box.clientHeight >= box.scrollHeight - END_TOLERANCE_IN_PX) {
			onReachEnd();
		}
	}

	// biome-ignore lint/correctness/useExhaustiveDependencies: checked again when the documents change, the box can then fit without scrolling
	useEffect(checkEnd, [documents]);

	return (
		<div className="space-y-2">
			<div
				ref={boxRef}
				onScroll={checkEnd}
				className="border-border max-h-[50dvh] space-y-8 overflow-y-auto rounded-lg border p-4"
				// biome-ignore lint/a11y/noNoninteractiveTabindex: the box scrolls, so the keyboard has to reach it
				tabIndex={0}
			>
				{documents.map((document) => (
					<section key={document.id} className="space-y-3">
						<h2 className="text-lg font-bold">{document.title}</h2>
						<p className="text-muted-foreground text-xs">
							{m.legal_version_label()} {document.version}
						</p>
						<LegalMarkdown>{document.content}</LegalMarkdown>
					</section>
				))}
			</div>
			<p className="text-muted-foreground text-xs">{m.legal_scroll_hint()}</p>
		</div>
	);
}
