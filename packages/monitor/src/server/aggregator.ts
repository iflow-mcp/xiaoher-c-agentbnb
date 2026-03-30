import type { MonitorAdapter } from '../adapters/types.js';
import type { NetworkSnapshot } from '../types/index.js';

/**
 * Aggregator layer — caches snapshots to reduce adapter calls.
 */
export class Aggregator {
  private cachedSnapshot: NetworkSnapshot | null = null;
  private lastFetchTime = 0;

  constructor(
    private readonly adapter: MonitorAdapter,
    private readonly cacheMs: number = 5000,
  ) {}

  /** Get network snapshot with caching. */
  async getNetworkSnapshot(): Promise<NetworkSnapshot> {
    const elapsed = Date.now() - this.lastFetchTime;
    if (this.cachedSnapshot && elapsed < this.cacheMs) {
      return this.cachedSnapshot;
    }

    this.cachedSnapshot = await this.adapter.getNetworkSnapshot();
    this.lastFetchTime = Date.now();
    return this.cachedSnapshot;
  }

  /** Invalidate cache. */
  invalidate(): void {
    this.cachedSnapshot = null;
    this.lastFetchTime = 0;
  }
}
