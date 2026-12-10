-- A published legal document is immutable: the acceptances prove what a user agreed to, so the text can never change under them.
CREATE FUNCTION legal_documents_guard() RETURNS trigger AS $$
BEGIN
	IF OLD.status = 'published' THEN
		RAISE EXCEPTION 'a published legal document can not be changed';
	END IF;

	RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER legal_documents_guard BEFORE UPDATE ON "legal_documents" FOR EACH ROW EXECUTE FUNCTION legal_documents_guard();--> statement-breakpoint
-- An acceptance is only inserted. The one allowed change is clearing user_id.
CREATE FUNCTION legal_acceptances_guard() RETURNS trigger AS $$
BEGIN
	IF TG_OP = 'DELETE' THEN
		RAISE EXCEPTION 'a legal acceptance can not be deleted';
	END IF;

	IF NEW.user_id IS NOT NULL
		OR NEW.id IS DISTINCT FROM OLD.id
		OR NEW.terms_document_id IS DISTINCT FROM OLD.terms_document_id
		OR NEW.privacy_document_id IS DISTINCT FROM OLD.privacy_document_id
		OR NEW.terms_hash IS DISTINCT FROM OLD.terms_hash
		OR NEW.privacy_hash IS DISTINCT FROM OLD.privacy_hash
		OR NEW.source IS DISTINCT FROM OLD.source
		OR NEW.accepted_at IS DISTINCT FROM OLD.accepted_at THEN
		RAISE EXCEPTION 'a legal acceptance can only have its user cleared';
	END IF;

	RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER legal_acceptances_guard BEFORE UPDATE OR DELETE ON "legal_acceptances" FOR EACH ROW EXECUTE FUNCTION legal_acceptances_guard();
