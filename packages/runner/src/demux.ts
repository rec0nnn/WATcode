import type { Writable } from 'node:stream';

/**
 * Split Docker's multiplexed attach stream into stdout and stderr.
 *
 * When a container has no TTY, Docker sends frames of the form
 *   [stream: 1 byte][0 0 0][length: uint32 big-endian][payload: length bytes]
 * where stream 1 = stdout and 2 = stderr. Frames can be split across (or packed into) TCP
 * chunks, so bytes are buffered until a whole header + payload has arrived.
 *
 * Returns a function to call with each incoming chunk.
 */
export function createDemuxer(stdout: Writable, stderr: Writable): (chunk: Buffer) => void {
  let pending: Buffer = Buffer.alloc(0);
  return (chunk) => {
    pending = pending.length === 0 ? chunk : Buffer.concat([pending, chunk]);
    while (pending.length >= 8) {
      const length = pending.readUInt32BE(4);
      if (pending.length < 8 + length) break;
      const payload = pending.subarray(8, 8 + length);
      const target = pending[0] === 2 ? stderr : stdout;
      target.write(payload);
      pending = pending.subarray(8 + length);
    }
  };
}
