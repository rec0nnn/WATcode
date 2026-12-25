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

/** Redis can't be reached, or didn't answer in time. The run was not queued. */
export class QueueUnavailableError extends Error {
  constructor(cause: unknown) {
    super('the run queue is unavailable', { cause });
    this.name = 'QueueUnavailableError';
  }
}

export function createBullRunQueue(
  redisUrl: string,
  queueName: string = RUN_QUEUE,
  /** How long Redis may take to answer. A student is waiting on the other end. */
  timeoutMs = 3_000,
): RunQueue {
  const queue = new Queue<RunJobData>(queueName, {
    connection: {
      url: redisUrl,
      // While disconnected, fail commands at once instead of holding them until Redis is back.
      enableOfflineQueue: false,
      // BullMQ backs off to 20 s between attempts. Runs are refused until we reconnect, so
      // keep trying every second.
      retryStrategy: () => 1_000,
    },
    defaultJobOptions: RUN_JOB_OPTIONS,
  });

  /**
   * `work`, or QueueUnavailableError if Redis fails or stays silent. The deadline covers what
   * enableOfflineQueue doesn't: the very first connection, and a connection that hangs.
   */
  async function reachRedis<T>(work: Promise<T>): Promise<T> {
    let timer: NodeJS.Timeout | undefined;
    const deadline = new Promise<never>((_, reject) => {
      timer = setTimeout(() => {
        reject(new Error(`Redis did not answer within ${timeoutMs} ms`));
      }, timeoutMs);
    });
    try {
      return await Promise.race([work, deadline]);
    } catch (err) {
      throw new QueueUnavailableError(err);
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    async enqueue(submissionId) {
      // The job id is the submission id, so the same submission can never be queued twice.
      await reachRedis(queue.add('run', { submissionId }, { jobId: submissionId }));
    },
    async pending() {
      const counts = await reachRedis(
        queue.getJobCounts('waiting', 'prioritized', 'delayed', 'active'),
      );
      return Object.values(counts).reduce((a, b) => a + b, 0);
    },
    close: () => queue.close(),
  };
}
