import { describe, it, expect } from 'vitest';
import { RingBuffer } from '../src/utils/ring-buffer.js';

describe('RingBuffer', () => {
  it('stores items up to capacity', () => {
    const buf = new RingBuffer<number>(3);
    buf.push(1);
    buf.push(2);
    buf.push(3);

    expect(buf.size).toBe(3);
    expect(buf.toArray()).toEqual([1, 2, 3]);
  });

  it('overwrites oldest when full', () => {
    const buf = new RingBuffer<number>(3);
    buf.push(1);
    buf.push(2);
    buf.push(3);
    buf.push(4);

    expect(buf.size).toBe(3);
    expect(buf.toArray()).toEqual([2, 3, 4]);
  });

  it('wraps around multiple times', () => {
    const buf = new RingBuffer<number>(2);
    buf.push(1);
    buf.push(2);
    buf.push(3);
    buf.push(4);
    buf.push(5);

    expect(buf.toArray()).toEqual([4, 5]);
  });

  it('returns recent items newest-first', () => {
    const buf = new RingBuffer<number>(5);
    buf.push(10);
    buf.push(20);
    buf.push(30);

    expect(buf.recent(2)).toEqual([30, 20]);
    expect(buf.recent(10)).toEqual([30, 20, 10]);
  });

  it('handles empty buffer', () => {
    const buf = new RingBuffer<string>(3);
    expect(buf.size).toBe(0);
    expect(buf.toArray()).toEqual([]);
    expect(buf.recent(5)).toEqual([]);
  });

  it('exposes maxSize', () => {
    const buf = new RingBuffer<number>(42);
    expect(buf.maxSize).toBe(42);
  });
});
