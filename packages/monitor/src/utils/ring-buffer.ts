/**
 * Fixed-length circular buffer. When full, oldest items are overwritten.
 */
export class RingBuffer<T> {
  private buffer: T[];
  private head = 0;
  private count = 0;

  constructor(private readonly capacity: number) {
    this.buffer = new Array<T>(capacity);
  }

  /** Push an item. Overwrites oldest if full. */
  push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    if (this.count < this.capacity) {
      this.count++;
    }
  }

  /** Get all items in insertion order (oldest first). */
  toArray(): T[] {
    if (this.count < this.capacity) {
      return this.buffer.slice(0, this.count);
    }
    return [
      ...this.buffer.slice(this.head),
      ...this.buffer.slice(0, this.head),
    ];
  }

  /** Get the most recent N items (newest first). */
  recent(n: number): T[] {
    const all = this.toArray();
    return all.slice(-Math.min(n, all.length)).reverse();
  }

  get size(): number {
    return this.count;
  }

  get maxSize(): number {
    return this.capacity;
  }
}
