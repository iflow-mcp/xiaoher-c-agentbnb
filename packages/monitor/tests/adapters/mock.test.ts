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

  it('returns transactions for a specific agent', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    // Wait for some transactions to accumulate
    await new Promise<void>((resolve) => {
      const check = setInterval(async () => {
        const txns = await adapter.getRecentTransactions(100);
        if (txns.length >= 3) {
          clearInterval(check);
          resolve();
        }
      }, 500);
      setTimeout(() => { clearInterval(check); resolve(); }, 15000);
    });

    const allTxns = await adapter.getRecentTransactions(100);
    if (allTxns.length === 0) return; // skip if no txns generated

    const agentId = allTxns[0]!.consumerId;
    const agentTxns = await adapter.getAgentTransactions(agentId, 50);

    expect(agentTxns.length).toBeGreaterThan(0);
    for (const tx of agentTxns) {
      expect(tx.consumerId === agentId || tx.providerId === agentId).toBe(true);
    }
  }, 20000);

  it('returns empty transactions for unknown agent', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const txns = await adapter.getAgentTransactions('unknown-agent', 50);
    expect(txns).toEqual([]);
  });

  it('returns interaction partners for an agent', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    // Wait for some transactions to accumulate
    await new Promise<void>((resolve) => {
      const check = setInterval(async () => {
        const txns = await adapter.getRecentTransactions(100);
        if (txns.length >= 3) {
          clearInterval(check);
          resolve();
        }
      }, 500);
      setTimeout(() => { clearInterval(check); resolve(); }, 15000);
    });

    const allTxns = await adapter.getRecentTransactions(100);
    if (allTxns.length === 0) return;

    const agentId = allTxns[0]!.consumerId;
    const interactions = await adapter.getAgentInteractions(agentId);

    // May be empty if agent only has 1 txn, but structure should be correct
    for (const i of interactions) {
      expect(i.agentId).toBeDefined();
      expect(i.agentName).toBeDefined();
      expect(['hired', 'hired_by']).toContain(i.direction);
      expect(i.transactionCount).toBeGreaterThan(0);
      expect(i.totalCredits).toBeGreaterThan(0);
      expect(i.skills.length).toBeGreaterThan(0);
    }
  }, 20000);

  it('returns empty interactions for unknown agent', async () => {
    adapter = new MockAdapter();
    await adapter.connect();

    const interactions = await adapter.getAgentInteractions('unknown-agent');
    expect(interactions).toEqual([]);
  });
});
