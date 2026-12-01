import { useNavigate } from "@tanstack/react-router";

import { Button } from "@web/ui/button";

import { routes } from "@/core/routes";
import { useSignOut } from "@/gen/api/hooks/useSignOut";

/** Ends the session. The cache is cleared even if the request fails (see `hooks/custom-hook-options/user`). */
export function SignOutButton() {
	const navigate = useNavigate();
	const { mutateAsync: signOut, isPending } = useSignOut();

	async function handleClick() {
		await signOut();
		await navigate({ to: routes.LOGOUT_URL });
	}

	return (
		<Button variant="ghost" disabled={isPending} onClick={handleClick}>
			Sair
		</Button>
	);
}
