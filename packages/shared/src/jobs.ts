import type { RunRequest } from './run.ts';

/** Name of the BullMQ queue between the API and the workers. */
export const RUN_QUEUE = 'runs';

/** Payload of a job on the run queue. */
export type RunJobData = RunRequest;
