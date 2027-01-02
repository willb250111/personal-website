CREATE TYPE "public"."project_status" AS ENUM('hidden', 'published');--> statement-breakpoint
CREATE TABLE "projects" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "projects_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"year" integer NOT NULL,
	"summary" text NOT NULL,
	"problem" text NOT NULL,
	"solution" text NOT NULL,
	"lessons" text NOT NULL,
	"tags" text[] DEFAULT '{}' NOT NULL,
	"tech_used" text[] DEFAULT '{}' NOT NULL,
	"cover_image" text,
	"cover_alt" text,
	"media" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"github_url" text,
	"is_group_work" boolean DEFAULT false NOT NULL,
	"status" "project_status" DEFAULT 'hidden' NOT NULL,
	"sort_order" integer NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_slug_unique" UNIQUE("slug"),
	CONSTRAINT "projects_cover_alt_required" CHECK ("projects"."cover_image" is null or ("projects"."cover_alt" is not null and "projects"."cover_alt" ~ '[^[:space:]]'))
);
--> statement-breakpoint
CREATE INDEX "projects_status_sort_order_idx" ON "projects" USING btree ("status","sort_order");