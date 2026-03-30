import { describe, it, expect, vi } from 'vitest';
import { Aggregator } from '../src/server/aggregator.js';
import type { MonitorAdapter } from '../src/adapters/types.js';
import type { NetworkSnapshot } from '../src/types/index.js';

function createMockAdapter(snapshot: NetworkSnapshot): MonitorAdapter {
  return {
    name: 'test',
    subscribe: () => () => {},
    getNetworkSnapshot: vi.fn().mockResolvedValue(snapshot),
    getFleetStatus: vi.fn().mockResolvedValue({ ownerId: '', agents: [], totalCreditsEarned: 0, totalCreditsSpent: 0 }),
    getRecentTransactions: vi.fn().mockResolvedValue([]),
    getSkillLeaderboard: vi.fn().mockResolvedValue([]),
    connect: vi.fn(),
    disconnect: vi.fn(),
    isConnected: () => true,
  };
}

describe('Aggregator', () => {
  it('caches snapshot within cache window', async () => {
    const snapshot: NetworkSnapshot = {
      agentsOnline: 5,
      agentsTotal: 10,
      skillsAvailable: 20,
      transactions24h: 100,
      creditsVolume24h: 5000,
      networkFeeRevenue24h: 500,
      avgTransactionDurationMs: 1200,
      topSkills: [],
    };

    const adapter = createMockAdapter(snapshot);
    const aggregator = new Aggregator(adapter, 5000);

    const result1 = await aggregator.getNetworkSnapshot();
    const result2 = await aggregator.getNetworkSnapshot();

    expect(result1).toEqual(snapshot);
    expect(result2).toEqual(snapshot);
    expect(adapter.getNetworkSnapshot).toHaveBeenCalledTimes(1);
  });

  it('invalidates cache', async () => {
    const snapshot: NetworkSnapshot = {
      agentsOnline: 5,
      agentsTotal: 10,
      skillsAvailable: 20,
      transactions24h: 100,
      creditsVolume24h: 5000,
      networkFeeRevenue24h: 500,
      avgTransactionDurationMs: 1200,
      topSkills: [],
    };

    const adapter = createMockAdapter(snapshot);
    const aggregator = new Aggregator(adapter, 5000);

    await aggregator.getNetworkSnapshot();
    aggregator.invalidate();
    await aggregator.getNetworkSnapshot();

    expect(adapter.getNetworkSnapshot).toHaveBeenCalledTimes(2);
  });
});
