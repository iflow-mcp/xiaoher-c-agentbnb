import type { MonitorAdapter } from './types.js';
import { MockAdapter } from './mock.js';
import { AgentBnBAdapter } from './agentbnb.js';

export type { MonitorAdapter } from './types.js';

interface AdapterOptions {
  relayUrl?: string;
  pollIntervalMs?: number;
}

/**
 * Create an adapter by name.
 */
export function createAdapter(name: string, options: AdapterOptions = {}): MonitorAdapter {
  switch (name) {
    case 'mock':
      return new MockAdapter();
    case 'agentbnb':
      return new AgentBnBAdapter({
        relayUrl: options.relayUrl ?? 'https://agentbnb.fly.dev',
        pollIntervalMs: options.pollIntervalMs,
      });
    default:
      throw new Error(`Unknown adapter: ${name}. Available: mock, agentbnb`);
  }
}
