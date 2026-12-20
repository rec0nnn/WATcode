import { Queue } from 'bullmq';
import { RUN_QUEUE, type RunJobData } from '@rp/shared';

/**
 * What the HTTP layer needs from the job queue. Routes depend on this interface, not on BullMQ,
 * so tests can use an in-memory fake and the queue could be swapped without touching routes.
 */
export interface RunQueue {
  enqueue(submissionId: string): Promise<void>;
  close(): Promise<void>;
}

export function createBullRunQueue(redisUrl: string): RunQueue {
  const queue = new Queue<RunJobData>(RUN_QUEUE, {
    connection: { url: redisUrl },
    defaultJobOptions: {
      // A run is deterministic: retrying a student's infinite loop would only waste a worker.
      attempts: 1,
      // The result lives in Postgres; the job is only a doorbell, so don't keep it around.
      removeOnComplete: true,
      removeOnFail: { age: 24 * 60 * 60 },
    },
  });

  return {
    async enqueue(submissionId) {
      // The job id is the submission id, so the same submission can never be queued twice.
      await queue.add('run', { submissionId }, { jobId: submissionId });
    },
    close: () => queue.close(),
  };
}
