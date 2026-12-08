CREATE TYPE "public"."category" AS ENUM('health', 'car', 'home', 'people', 'other');--> statement-breakpoint
CREATE TYPE "public"."repeat_unit" AS ENUM('day', 'week', 'month', 'year');--> statement-breakpoint
CREATE TYPE "public"."schedule_kind" AS ENUM('fixed', 'after_last_done');--> statement-breakpoint
CREATE TABLE "completions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"item_id" uuid NOT NULL,
	"done_on" date NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text NOT NULL,
	"name" text NOT NULL,
	"category" "category" DEFAULT 'other' NOT NULL,
	"schedule_kind" "schedule_kind" NOT NULL,
	"repeat_every" integer NOT NULL,
	"repeat_unit" "repeat_unit" NOT NULL,
	"anchor_date" date,
	"remind_days_before" integer DEFAULT 14 NOT NULL,
	"notes" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "items_repeat_every_positive" CHECK ("items"."repeat_every" > 0),
	CONSTRAINT "items_remind_days_not_negative" CHECK ("items"."remind_days_before" >= 0),
	CONSTRAINT "items_fixed_needs_anchor_date" CHECK ("items"."schedule_kind" <> 'fixed' OR "items"."anchor_date" IS NOT NULL)
);
--> statement-breakpoint
ALTER TABLE "completions" ADD CONSTRAINT "completions_item_id_items_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."items"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "completions_item_id_done_on_idx" ON "completions" USING btree ("item_id","done_on");--> statement-breakpoint
CREATE INDEX "items_user_id_idx" ON "items" USING btree ("user_id");