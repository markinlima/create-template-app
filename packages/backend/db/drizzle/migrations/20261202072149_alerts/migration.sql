CREATE TYPE "alert_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TABLE "alerts" (
	"id" text PRIMARY KEY DEFAULT uuidv7(),
	"type" text NOT NULL,
	"locale" text NOT NULL,
	"content" jsonb NOT NULL,
	"status" "alert_status" DEFAULT 'draft'::"alert_status" NOT NULL,
	"starts_at" timestamp(3),
	"ends_at" timestamp(3) NOT NULL,
	"published_at" timestamp(3),
	"created_by" text,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL,
	CONSTRAINT "alerts_published_fields_check" CHECK ("status" = 'draft' OR ("starts_at" IS NOT NULL AND "published_at" IS NOT NULL)),
	CONSTRAINT "alerts_period_check" CHECK ("starts_at" IS NULL OR "ends_at" > "starts_at")
);
--> statement-breakpoint
CREATE INDEX "alerts_status_locale_starts_at_ends_at_index" ON "alerts" ("status","locale","starts_at","ends_at");--> statement-breakpoint
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;