CREATE TABLE "uses" (
	"check_id" uuid PRIMARY KEY NOT NULL,
	"user_id" text,
	"visitor" text,
	"address_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE INDEX "uses_time" ON "uses" USING btree ("created_at");--> statement-breakpoint
INSERT INTO "uses" ("check_id", "user_id", "visitor", "address_hash", "created_at")
SELECT "checks"."id", "ideas"."user_id", "ideas"."visitor", "ideas"."address_hash", "checks"."created_at"
FROM "checks"
JOIN "ideas" ON "ideas"."id" = "checks"."idea_id"
WHERE "checks"."reason" = 'asked' AND "checks"."created_at" > now() - interval '24 hours';
