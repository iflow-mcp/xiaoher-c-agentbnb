import { describe, it, expect, afterEach } from 'vitest';
import { MockAdapter } from '../../src/adapters/mock.js';

describe('MockAdapter', () => {
  let adapter: MockAdapter;

  afterEach(async () => {
    if (adapter) await adapter.disconnect();
  });

  it('has name "mock"', () => {
    adapter = new MockAdapter();
    expect(adapter.name).toBe('mock');
  });

  it('connects and disconnects', async () => {
    adapter = new MockAdapter();
    expect(adapter.isConnected()).toBe(false);

    await adapter.connect();
    expect(adapter.isConnected()).toBe(true);

    await adapter.disconnect();
    expect(adapter.isConnected()).toBe(false);
  });

  it('returns a network snapshot', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const snapshot = await adapter.getNetworkSnapshot();
    expect(snapshot.agentsOnline).toBeGreaterThan(0);
    expect(snapshot.agentsTotal).toBe(10);
    expect(snapshot.skillsAvailable).toBe(20);
  });

  it('returns fleet status for an owner', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const fleet = await adapter.getFleetStatus('cheng-wen');
    expect(fleet.ownerId).toBe('cheng-wen');
    expect(fleet.agents.length).toBe(2); // Noodle + Chunk
    expect(fleet.agents[0]!.name).toBe('Noodle');
  });

  it('returns empty fleet for unknown owner', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const fleet = await adapter.getFleetStatus('nobody');
    expect(fleet.ownerId).toBe('nobody');
    expect(fleet.agents).toEqual([]);
  });

  it('subscribes and receives events', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const events: unknown[] = [];
    const unsub = adapter.subscribe((event) => events.push(event));

    // Wait for at least one event (mock emits every 2-5s)
    await new Promise<void>((resolve) => {
      const check = setInterval(() => {
        if (events.length > 0) {
          clearInterval(check);
          resolve();
        }
      }, 500);
      // Safety timeout
      setTimeout(() => {
        clearInterval(check);
        resolve();
      }, 8000);
    });

    unsub();
    expect(events.length).toBeGreaterThan(0);
  }, 10000);

  it('returns recent transactions', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    // Initially empty
    const txns = await adapter.getRecentTransactions(10);
    expect(Array.isArray(txns)).toBe(true);
  });

  it('returns skill leaderboard', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const skills = await adapter.getSkillLeaderboard(5);
    expect(skills.length).toBe(5);
    expect(skills[0]!.skillName).toBeDefined();
    expect(skills[0]!.successRate).toBeGreaterThan(0);
  });
});
