import { Queue } from 'bullmq';
import { RUN_QUEUE, type RunJobData, type RunResult, type RunView } from '@rp/shared';

/**
 * What the HTTP layer needs from the job queue. Routes depend on this interface, not on BullMQ,
 * so tests can use an in-memory fake and the queue could be swapped without touching routes.
 */
export interface RunQueue {
  enqueue(data: RunJobData): Promise<string>;
  get(id: string): Promise<RunView | null>;
  close(): Promise<void>;
}

export function createBullRunQueue(redisUrl: string): RunQueue {
  const queue = new Queue<RunJobData, RunResult>(RUN_QUEUE, {
    connection: { url: redisUrl },
    defaultJobOptions: {
      // A run is deterministic: retrying a student's infinite loop would only waste a worker.
      attempts: 1,
      // Results are kept briefly for polling; permanent history arrives with the database.
      removeOnComplete: { age: 60 * 60, count: 10_000 },
      removeOnFail: { age: 24 * 60 * 60 },
    },
  });

  return {
    async enqueue(data) {
      const job = await queue.add('run', data);
      if (!job.id) throw new Error('queue returned a job without an id');
      return job.id;
    },

    async get(id) {
      const job = await queue.getJob(id);
      if (!job) return null;
      const state = await job.getState();
      switch (state) {
        case 'completed':
          return { id, state: 'done', result: job.returnvalue };
        case 'failed':
          return { id, state: 'failed' };
        case 'active':
          return { id, state: 'running' };
        default:
          return { id, state: 'queued' };
      }
    },

    close: () => queue.close(),
  };
}
