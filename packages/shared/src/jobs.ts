/** Name of the BullMQ queue between the API and the workers. */
export const RUN_QUEUE = 'runs';

/**
 * Payload of a job on the run queue: only the submission's id. The worker loads the code and
 * tests from the database, so nothing sensitive (hidden tests, other people's code) sits in Redis.
 */
export interface RunJobData {
  submissionId: string;
}

/**
 * BullMQ priority of guest runs. Jobs without a priority go first, so a guest never keeps someone
 * with an account waiting in the queue.
 */
export const GUEST_RUN_PRIORITY = 1;

/**
 * Options for every run job. The API uses them when queueing, and the worker reads `attempts`
 * to tell a retry from a final failure.
 */
export const RUN_JOB_OPTIONS = {
  // Retries are for our failures only (Docker briefly unreachable, a database blip). A student's
  // infinite loop or crash is a *result*, not an error, so it is never retried. Capped so a run
  // that somehow always breaks the worker can't loop forever.
  attempts: 3,
  backoff: { type: 'exponential', delay: 1_000 },
  // The result lives in Postgres; the job is only a doorbell, so don't keep it around.
  removeOnComplete: true,
  removeOnFail: { age: 24 * 60 * 60 },
} as const;
