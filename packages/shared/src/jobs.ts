/** Name of the BullMQ queue between the API and the workers. */
export const RUN_QUEUE = 'runs';

/**
 * Payload of a job on the run queue: only the submission's id. The worker loads the code and
 * tests from the database, so nothing sensitive (hidden tests, other people's code) sits in Redis.
 */
export interface RunJobData {
  submissionId: string;
}
