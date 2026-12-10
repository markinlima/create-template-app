import { Markdown } from "@tanstack/markdown/react";

interface LegalMarkdownProps {
	children: string;
}

/** The text of a legal document, written in markdown. Raw HTML is not rendered and unsafe URLs are dropped. */
export function LegalMarkdown({ children }: LegalMarkdownProps) {
	return (
		<div className="[&_a]:text-primary [&_blockquote]:text-muted-foreground [&_code]:bg-muted [&_hr]:border-border space-y-3 text-base leading-relaxed break-words [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_code]:rounded [&_code]:px-1 [&_h1]:text-2xl [&_h1]:font-bold [&_h2]:pt-2 [&_h2]:text-xl [&_h2]:font-bold [&_h3]:text-lg [&_h3]:font-bold [&_li]:mb-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5">
			<Markdown>{children}</Markdown>
		</div>
	);
}
