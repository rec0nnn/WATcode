import { Queue } from 'bullmq';
import { RUN_JOB_OPTIONS, RUN_QUEUE, type RunJobData } from '@rp/shared';

/**
 * What the HTTP layer needs from the job queue. Routes depend on this interface, not on BullMQ,
 * so tests can use an in-memory fake and the queue could be swapped without touching routes.
 */
export interface RunQueue {
  enqueue(submissionId: string): Promise<void>;
  /** Jobs not yet finished: waiting, delayed (between retries) or being run right now. */
  pending(): Promise<number>;
  close(): Promise<void>;
}

export function createBullRunQueue(redisUrl: string, queueName: string = RUN_QUEUE): RunQueue {
  const queue = new Queue<RunJobData>(queueName, {
    connection: { url: redisUrl },
    defaultJobOptions: RUN_JOB_OPTIONS,
  });

  return {
    async enqueue(submissionId) {
      // The job id is the submission id, so the same submission can never be queued twice.
      await queue.add('run', { submissionId }, { jobId: submissionId });
    },
    async pending() {
      const counts = await queue.getJobCounts('waiting', 'prioritized', 'delayed', 'active');
      return Object.values(counts).reduce((a, b) => a + b, 0);
    },
    close: () => queue.close(),
  };
}
