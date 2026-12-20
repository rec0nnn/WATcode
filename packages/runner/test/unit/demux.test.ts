import { PassThrough } from 'node:stream';
import { describe, expect, it } from 'vitest';
import { createDemuxer } from '../../src/demux.ts';

function frame(stream: 1 | 2, text: string): Buffer {
  const payload = Buffer.from(text);
  const header = Buffer.alloc(8);
  header[0] = stream;
  header.writeUInt32BE(payload.length, 4);
  return Buffer.concat([header, payload]);
}

function collect() {
  const out = new PassThrough();
  const chunks: Buffer[] = [];
  out.on('data', (c: Buffer) => chunks.push(c));
  return { out, text: () => Buffer.concat(chunks).toString() };
}

describe('createDemuxer', () => {
  it('routes stdout and stderr frames to the right streams', () => {
    const o = collect();
    const e = collect();
    const push = createDemuxer(o.out, e.out);
    push(Buffer.concat([frame(1, 'hello '), frame(2, 'oops'), frame(1, 'world')]));
    expect(o.text()).toBe('hello world');
    expect(e.text()).toBe('oops');
  });

  it('handles frames split across chunks at any byte', () => {
    const bytes = Buffer.concat([frame(1, 'abc'), frame(2, 'def'), frame(1, 'ghi')]);
    for (let cut = 1; cut < bytes.length; cut++) {
      const o = collect();
      const e = collect();
      const push = createDemuxer(o.out, e.out);
      push(bytes.subarray(0, cut));
      push(bytes.subarray(cut));
      expect(o.text()).toBe('abcghi');
      expect(e.text()).toBe('def');
    }
  });
});
