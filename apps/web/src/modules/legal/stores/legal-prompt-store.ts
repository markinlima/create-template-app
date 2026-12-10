import { create } from "zustand";

interface LegalPromptState {
	/** Whether the prompt that asks for the acceptance is on the screen. It can't be closed by the user: only accepting or signing out ends it. */
	isOpen: boolean;
	setOpen: (isOpen: boolean) => void;
}

/** The state of the legal prompt: only what the screen needs, the documents and the acceptance come from the query cache. */
export const useLegalPromptStore = create<LegalPromptState>()((set) => ({
	isOpen: false,
	setOpen: (isOpen) => set({ isOpen }),
}));
