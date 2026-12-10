import { useNavigate } from "@tanstack/react-router";

import { Button, type ButtonProps } from "@web/ui/button";

import { routes } from "@/core/routes";
import { useSignOut } from "@/gen/api/hooks/useSignOut";
import { m } from "@/gen/i18n/paraglide/messages";

type SignOutButtonProps = Omit<ButtonProps, "onClick" | "disabled" | "children">;

/** Ends the session. The cache is cleared even if the request fails (see `hooks/custom-hook-options/user`). It is a ghost button unless told otherwise. */
export function SignOutButton({ variant = "ghost", ...props }: SignOutButtonProps) {
	const navigate = useNavigate();
	const { mutateAsync: signOut, isPending } = useSignOut();

	async function handleClick() {
		await signOut();
		await navigate({ to: routes.LOGOUT_URL });
	}

	return (
		<Button {...props} variant={variant} disabled={isPending} onClick={handleClick}>
			{m.auth_sign_out()}
		</Button>
	);
}
