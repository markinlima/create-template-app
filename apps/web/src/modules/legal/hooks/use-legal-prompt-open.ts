import { useLegalPromptStore } from "@/modules/legal/stores/legal-prompt-store";

/** Whether the legal prompt is on the screen. */
export function useLegalPromptOpen() {
	return useLegalPromptStore((state) => state.isOpen);
}
