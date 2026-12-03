ALTER TABLE "app_user" ADD COLUMN "username" varchar(60);--> statement-breakpoint
WITH "base" AS (
	SELECT
		"id",
		left(split_part("email", '@', 1), 50) AS "base_username",
		row_number() OVER (
			PARTITION BY left(split_part("email", '@', 1), 50)
			ORDER BY "id"
		) AS "position"
	FROM "app_user"
)
UPDATE "app_user" AS "u"
SET "username" = CASE
	WHEN "base"."position" = 1 THEN "base"."base_username"
	ELSE "base"."base_username" || "base"."position"::text
END
FROM "base"
WHERE "u"."id" = "base"."id";--> statement-breakpoint
ALTER TABLE "app_user" ALTER COLUMN "username" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "app_user" ADD CONSTRAINT "app_user_username_unique" UNIQUE("username");
