/** The sha256 of the text of a legal document, in hex. It is stored when a version is published and copied into each acceptance. */
export function hashLegalContent(content: string) {
	return new Bun.CryptoHasher("sha256").update(content).digest("hex");
}
