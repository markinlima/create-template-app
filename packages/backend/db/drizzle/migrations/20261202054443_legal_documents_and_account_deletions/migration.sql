CREATE TYPE "legal_acceptance_source" AS ENUM('sign-up', 'prompt');--> statement-breakpoint
CREATE TYPE "legal_document_kind" AS ENUM('terms', 'privacy');--> statement-breakpoint
CREATE TYPE "legal_document_status" AS ENUM('draft', 'published');--> statement-breakpoint
CREATE TYPE "user_status" AS ENUM('active', 'marked_for_deletion', 'deleted');--> statement-breakpoint
CREATE TABLE "account_deletions" (
	"id" text PRIMARY KEY DEFAULT uuidv7(),
	"user_id" text NOT NULL,
	"reason" text,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"deletes_at" timestamp(3) NOT NULL,
	"deleted_at" timestamp(3),
	"cancelled_at" timestamp(3)
);
--> statement-breakpoint
CREATE TABLE "legal_acceptances" (
	"id" text PRIMARY KEY DEFAULT uuidv7(),
	"user_id" text,
	"terms_document_id" text NOT NULL,
	"privacy_document_id" text NOT NULL,
	"terms_hash" text NOT NULL,
	"privacy_hash" text NOT NULL,
	"source" "legal_acceptance_source" NOT NULL,
	"accepted_at" timestamp(3) DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "legal_documents" (
	"id" text PRIMARY KEY DEFAULT uuidv7(),
	"kind" "legal_document_kind" NOT NULL,
	"status" "legal_document_status" DEFAULT 'draft'::"legal_document_status" NOT NULL,
	"version" integer,
	"title" text NOT NULL,
	"content" text NOT NULL,
	"content_hash" text,
	"requires_acceptance" boolean DEFAULT true NOT NULL,
	"effective_at" timestamp(3),
	"published_at" timestamp(3),
	"created_by" text,
	"created_at" timestamp(3) DEFAULT now() NOT NULL,
	"updated_at" timestamp(3) DEFAULT now() NOT NULL,
	CONSTRAINT "legal_documents_kind_version_unique" UNIQUE("kind","version"),
	CONSTRAINT "legal_documents_published_fields_check" CHECK ("status" = 'draft' OR ("version" IS NOT NULL AND "content_hash" IS NOT NULL AND "published_at" IS NOT NULL AND "effective_at" IS NOT NULL))
);
--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "status" "user_status" DEFAULT 'active'::"user_status" NOT NULL;--> statement-breakpoint
CREATE INDEX "account_deletions_user_id_index" ON "account_deletions" ("user_id");--> statement-breakpoint
CREATE INDEX "account_deletions_deletes_at_index" ON "account_deletions" ("deletes_at");--> statement-breakpoint
CREATE INDEX "legal_acceptances_user_id_accepted_at_index" ON "legal_acceptances" ("user_id","accepted_at");--> statement-breakpoint
CREATE INDEX "legal_acceptances_terms_document_id_index" ON "legal_acceptances" ("terms_document_id");--> statement-breakpoint
CREATE INDEX "legal_acceptances_privacy_document_id_index" ON "legal_acceptances" ("privacy_document_id");--> statement-breakpoint
CREATE INDEX "legal_documents_kind_status_version_index" ON "legal_documents" ("kind","status","version");--> statement-breakpoint
CREATE INDEX "users_status_index" ON "users" ("status");--> statement-breakpoint
ALTER TABLE "account_deletions" ADD CONSTRAINT "account_deletions_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id");--> statement-breakpoint
ALTER TABLE "legal_acceptances" ADD CONSTRAINT "legal_acceptances_user_id_users_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL;--> statement-breakpoint
ALTER TABLE "legal_acceptances" ADD CONSTRAINT "legal_acceptances_terms_document_id_legal_documents_id_fkey" FOREIGN KEY ("terms_document_id") REFERENCES "legal_documents"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "legal_acceptances" ADD CONSTRAINT "legal_acceptances_privacy_document_id_legal_documents_id_fkey" FOREIGN KEY ("privacy_document_id") REFERENCES "legal_documents"("id") ON DELETE RESTRICT;--> statement-breakpoint
ALTER TABLE "legal_documents" ADD CONSTRAINT "legal_documents_created_by_users_id_fkey" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL;