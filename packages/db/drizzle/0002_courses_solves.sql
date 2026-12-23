CREATE TABLE "problem_topics" (
	"problem_id" integer NOT NULL,
	"position" integer NOT NULL,
	"topic" text NOT NULL,
	CONSTRAINT "problem_topics_problem_id_position_pk" PRIMARY KEY("problem_id","position"),
	CONSTRAINT "problem_topics_problemId_topic_unique" UNIQUE("problem_id","topic")
);
--> statement-breakpoint
CREATE TABLE "solves" (
	"user_id" uuid NOT NULL,
	"problem_id" integer NOT NULL,
	"submission_id" uuid,
	"solved_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "solves_user_id_problem_id_pk" PRIMARY KEY("user_id","problem_id")
);
--> statement-breakpoint
-- Hand-edited: existing problems need a course and points before the columns can be NOT NULL.
-- Every problem so far is CS 135. Points start at the bottom of each difficulty's band, which
-- the points CHECK accepts; the migrate service's sync sets the real values straight after.
ALTER TABLE "problems" ADD COLUMN "course" text DEFAULT 'cs135' NOT NULL;--> statement-breakpoint
ALTER TABLE "problems" ALTER COLUMN "course" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "problems" ADD COLUMN "points" integer;--> statement-breakpoint
UPDATE "problems" SET "points" = CASE "difficulty" WHEN 'easy' THEN 10 WHEN 'medium' THEN 25 ELSE 50 END;--> statement-breakpoint
ALTER TABLE "problems" ALTER COLUMN "points" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "show_on_leaderboard" boolean DEFAULT true NOT NULL;--> statement-breakpoint
ALTER TABLE "problem_topics" ADD CONSTRAINT "problem_topics_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solves" ADD CONSTRAINT "solves_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solves" ADD CONSTRAINT "solves_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "solves" ADD CONSTRAINT "solves_submission_id_submissions_id_fk" FOREIGN KEY ("submission_id") REFERENCES "public"."submissions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "problem_topics_topic_index" ON "problem_topics" USING btree ("topic");--> statement-breakpoint
CREATE INDEX "solves_problem_id_index" ON "solves" USING btree ("problem_id");--> statement-breakpoint
ALTER TABLE "problems" ADD CONSTRAINT "problems_course_check" CHECK ("problems"."course" in ('cs135', 'cs136', 'cs246', 'cs240', 'cs341'));--> statement-breakpoint
ALTER TABLE "problems" ADD CONSTRAINT "problems_points_check" CHECK ("problems"."points" % 5 = 0 and (("problems"."difficulty" = 'easy' and "problems"."points" between 10 and 20) or ("problems"."difficulty" = 'medium' and "problems"."points" between 25 and 45) or ("problems"."difficulty" = 'hard' and "problems"."points" between 50 and 100)));--> statement-breakpoint
-- Hand-edited: backfill solves from the passing submissions made before this table existed,
-- keeping each user's earliest one per problem. Playground runs (no problem) and runs with no
-- user never score.
INSERT INTO "solves" ("user_id", "problem_id", "submission_id", "solved_at")
SELECT DISTINCT ON ("user_id", "problem_id")
  "user_id", "problem_id", "id", coalesce("finished_at", "created_at")
FROM "submissions"
WHERE "passed" AND "user_id" IS NOT NULL AND "problem_id" IS NOT NULL
ORDER BY "user_id", "problem_id", coalesce("finished_at", "created_at"), "id";
