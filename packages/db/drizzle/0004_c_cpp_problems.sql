ALTER TABLE "problems" DROP CONSTRAINT "problems_language_check";--> statement-breakpoint
ALTER TABLE "submissions" DROP CONSTRAINT "submissions_language_check";--> statement-breakpoint
ALTER TABLE "problem_tests" ALTER COLUMN "check" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "problem_tests" ADD COLUMN "call" text;--> statement-breakpoint
ALTER TABLE "problem_tests" ADD COLUMN "expected" text;--> statement-breakpoint
ALTER TABLE "problem_tests" ADD COLUMN "stdin" text;--> statement-breakpoint
ALTER TABLE "problems" ADD COLUMN "support_code" text;--> statement-breakpoint
ALTER TABLE "problem_tests" ADD CONSTRAINT "problem_tests_shape_check" CHECK (("problem_tests"."check" is not null and "problem_tests"."call" is null and "problem_tests"."expected" is null and "problem_tests"."stdin" is null)
        or ("problem_tests"."check" is null and "problem_tests"."call" is not null and "problem_tests"."expected" is not null));--> statement-breakpoint
ALTER TABLE "problems" ADD CONSTRAINT "problems_language_check" CHECK ("problems"."language" in ('bsl', 'bsl+', 'isl', 'isl+', 'c', 'cpp'));--> statement-breakpoint
ALTER TABLE "submissions" ADD CONSTRAINT "submissions_language_check" CHECK ("submissions"."language" in ('bsl', 'bsl+', 'isl', 'isl+', 'c', 'cpp'));