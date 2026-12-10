import { Link } from "@tanstack/react-router";
import { ArrowLeftIcon } from "lucide-react";
import type { ComponentType, ReactNode } from "react";

import { Form } from "@web/form";
import { Badge } from "@web/ui/badge";
import { RoundedIcon } from "@web/ui/rounded-icon";

import { routes } from "@/core/routes";
import { m } from "@/gen/i18n/paraglide/messages";

interface LegalEditorShellProps {
	title: string;
	icon: ComponentType;
	/** What the document is now, shown next to the title. */
	badge: string;
	submitLabel: string;
	children: ReactNode;
}

/**
 * The editor of a document, over the whole screen: a bar with the way back, the title and the save button, and the body below it.
 * It is the `form` element, so it must be inside `<form.AppForm>`.
 */
export function LegalEditorShell({ title, icon: Icon, badge, submitLabel, children }: LegalEditorShellProps) {
	return (
		<Form className="bg-background fixed inset-0 z-40 flex flex-col">
			<header className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3">
				<div className="flex items-center gap-3">
					<Link
						to={routes.ADMIN_LEGAL_URL}
						aria-label={m.admin_legal_back_to_documents()}
						className="text-muted-foreground hover:text-foreground hover:bg-muted flex size-9 items-center justify-center rounded-full"
					>
						<ArrowLeftIcon className="size-5" />
					</Link>
					<RoundedIcon>
						<Icon />
					</RoundedIcon>
					<h1 className="text-lg font-bold">{title}</h1>
					<Badge variant="warning">{badge}</Badge>
				</div>
				<div className="flex items-center gap-3">
					<Form.error />
					<Form.submitButton raised>{submitLabel}</Form.submitButton>
				</div>
			</header>
			{children}
		</Form>
	);
}
