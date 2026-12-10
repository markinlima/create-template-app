CREATE TYPE "privacy_consent_source" AS ENUM('banner', 'settings');--> statement-breakpoint
CREATE TABLE "privacy_consents" (
	"id" text PRIMARY KEY DEFAULT uuidv7(),
	"user_id" text NOT NULL,
	"consent_version" integer NOT NULL,
	"choices" jsonb NOT NULL,
	"source" "privacy_consent_source" NOT NULL,
	"answered_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "privacy_consents_user_id_answered_at_index" ON "privacy_consents" ("user_id","answered_at");--> statement-breakpoint
ALTER TABLE "privacy_consents" ADD CONSTRAINT "privacy_consents_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");