-- A privacy consent is only inserted: the history proves when each choice was given and when it was withdrawn.
CREATE FUNCTION privacy_consents_guard() RETURNS trigger AS $$
BEGIN
	RAISE EXCEPTION 'a privacy consent can not be changed or deleted';
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER privacy_consents_guard BEFORE UPDATE OR DELETE ON "privacy_consents" FOR EACH ROW EXECUTE FUNCTION privacy_consents_guard();
