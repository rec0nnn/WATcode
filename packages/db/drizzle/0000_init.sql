CREATE TABLE "problem_tests" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "problem_tests_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"problem_id" integer NOT NULL,
	"position" integer NOT NULL,
	"name" text NOT NULL,
	"kind" text NOT NULL,
	"check" text NOT NULL,
	CONSTRAINT "problem_tests_problemId_position_unique" UNIQUE("problem_id","position"),
	CONSTRAINT "problem_tests_kind_check" CHECK ("problem_tests"."kind" in ('public', 'hidden'))
);
--> statement-breakpoint
CREATE TABLE "problems" (
	"id" integer PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "problems_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 2147483647 START WITH 1 CACHE 1),
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"topic" text NOT NULL,
	"difficulty" text NOT NULL,
	"language" text NOT NULL,
	"position" integer NOT NULL,
	"description_md" text NOT NULL,
	"starter_code" text NOT NULL,
	"solution_code" text NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "problems_slug_unique" UNIQUE("slug"),
	CONSTRAINT "problems_topic_check" CHECK ("problems"."topic" in ('recursion', 'lists', 'structures', 'trees', 'higher-order-functions', 'local', 'lambda')),
	CONSTRAINT "problems_difficulty_check" CHECK ("problems"."difficulty" in ('easy', 'medium', 'hard')),
	CONSTRAINT "problems_language_check" CHECK ("problems"."language" in ('bsl', 'bsl+', 'isl', 'isl+'))
);
--> statement-breakpoint
CREATE TABLE "submissions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"problem_id" integer,
	"language" text NOT NULL,
	"code" text NOT NULL,
	"state" text DEFAULT 'queued' NOT NULL,
	"status" text,
	"passed" boolean,
	"result" jsonb,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"started_at" timestamp with time zone,
	"finished_at" timestamp with time zone,
	CONSTRAINT "submissions_language_check" CHECK ("submissions"."language" in ('bsl', 'bsl+', 'isl', 'isl+')),
	CONSTRAINT "submissions_state_check" CHECK ("submissions"."state" in ('queued', 'running', 'done', 'failed')),
	CONSTRAINT "submissions_status_check" CHECK ("submissions"."status" in ('ok', 'compile_error', 'runtime_error', 'timeout', 'memory_limit', 'output_limit', 'internal_error'))
);
--> statement-breakpoint
ALTER TABLE "problem_tests" ADD CONSTRAINT "problem_tests_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_problem_id_problems_id_fk" FOREIGN KEY ("problem_id") REFERENCES "public"."problems"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "submissions_problem_id_created_at_index" ON "submissions" USING btree ("problem_id","created_at");