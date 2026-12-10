/** Escapes `%`, `_` and `\` in a text that goes inside a `LIKE` pattern, so the user searches for them literally and not as wildcards. */
export function escapeLikePattern(text: string) {
	return text.replace(/[\\%_]/g, (character) => `\\${character}`);
}
