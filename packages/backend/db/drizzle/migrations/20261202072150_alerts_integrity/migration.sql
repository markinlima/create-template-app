-- A published alert is immutable but for its end: readers already saw it, so only `ends_at` can move (to end it earlier or later).
CREATE FUNCTION alerts_guard() RETURNS trigger AS $$
BEGIN
	IF OLD.status = 'published' AND (
		NEW.id IS DISTINCT FROM OLD.id
		OR NEW.type IS DISTINCT FROM OLD.type
		OR NEW.locale IS DISTINCT FROM OLD.locale
		OR NEW.content IS DISTINCT FROM OLD.content
		OR NEW.status IS DISTINCT FROM OLD.status
		OR NEW.starts_at IS DISTINCT FROM OLD.starts_at
		OR NEW.published_at IS DISTINCT FROM OLD.published_at
		OR NEW.created_at IS DISTINCT FROM OLD.created_at
	) THEN
		RAISE EXCEPTION 'a published alert can only have its end changed';
	END IF;

	RETURN NEW;
END;
$$ LANGUAGE plpgsql;--> statement-breakpoint
CREATE TRIGGER alerts_guard BEFORE UPDATE ON "alerts" FOR EACH ROW EXECUTE FUNCTION alerts_guard();
