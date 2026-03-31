import { describe, it, expect, afterEach } from 'vitest';
import { AgentBnBAdapter } from '../../src/adapters/agentbnb.js';

describe('AgentBnBAdapter', () => {
  let adapter: AgentBnBAdapter;

  afterEach(async () => {
    if (adapter) await adapter.disconnect();
  });

  it('has name "agentbnb"', () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    expect(adapter.name).toBe('agentbnb');
  });

  it('connects and disconnects', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    expect(adapter.isConnected()).toBe(false);

    await adapter.connect();
    expect(adapter.isConnected()).toBe(true);

    await adapter.disconnect();
    expect(adapter.isConnected()).toBe(false);
  });

  it('returns empty snapshot (stub)', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    await adapter.connect();

    const snapshot = await adapter.getNetworkSnapshot();
    expect(snapshot.agentsOnline).toBe(0);
    expect(snapshot.topSkills).toEqual([]);
  });

  it('returns empty fleet (stub)', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    await adapter.connect();

    const fleet = await adapter.getFleetStatus('test');
    expect(fleet.ownerId).toBe('test');
    expect(fleet.agents).toEqual([]);
  });

  it('subscribe returns unsubscribe function', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    await adapter.connect();

    const unsub = adapter.subscribe(() => {});
    expect(typeof unsub).toBe('function');
    unsub();
  });

  it('returns empty agent transactions (stub)', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    await adapter.connect();

    const txns = await adapter.getAgentTransactions('test-agent', 50);
    expect(txns).toEqual([]);
  });

  it('returns empty agent interactions (stub)', async () => {
    adapter = new AgentBnBAdapter({ relayUrl: 'http://localhost:7701' });
    await adapter.connect();

    const interactions = await adapter.getAgentInteractions('test-agent');
    expect(interactions).toEqual([]);
  });
});
