import type { ComponentType, ReactNode } from "react";

import { RoundedIcon } from "@web/ui/rounded-icon";

interface AdminPageProps {
	title: string;
	description: string;
	icon: ComponentType<{ className?: string }>;
	/** What goes on the right of the title: the main action of the page. */
	actions?: ReactNode;
	children: ReactNode;
}

/** The frame of the page of a feature: its title, what it is for and the main action, then the content. */
export function AdminPage({ title, description, icon: Icon, actions, children }: AdminPageProps) {
	return (
		<section className="mx-auto flex w-full max-w-4xl flex-col gap-6">
			<header className="flex flex-wrap items-start justify-between gap-4">
				<div className="flex items-start gap-3">
					<RoundedIcon>
						<Icon />
					</RoundedIcon>
					<div>
						<h1 className="text-2xl font-bold">{title}</h1>
						<p className="text-muted-foreground max-w-xl text-sm">{description}</p>
					</div>
				</div>
				{actions}
			</header>
			{children}
		</section>
	);
}
