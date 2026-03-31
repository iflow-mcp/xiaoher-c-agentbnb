import type { MonitorAdapter } from './types.js';
import type {
  NetworkEvent,
  NetworkSnapshot,
  FleetStatus,
  Transaction,
  SkillRanking,
  AgentInteraction,
} from '../types/index.js';

interface AgentBnBAdapterConfig {
  relayUrl: string;
  pollIntervalMs: number;
  wsReconnectMs: number;
}

/**
 * AgentBnB Relay adapter.
 *
 * Connects to a live AgentBnB relay for real data.
 * Phase 4 implementation — currently stubs that return empty results.
 */
export class AgentBnBAdapter implements MonitorAdapter {
  readonly name = 'agentbnb';

  private config: AgentBnBAdapterConfig;
  private listeners = new Set<(event: NetworkEvent) => void>();
  private connected = false;

  constructor(config: Partial<AgentBnBAdapterConfig> & { relayUrl: string }) {
    this.config = {
      pollIntervalMs: config.pollIntervalMs ?? 5000,
      wsReconnectMs: config.wsReconnectMs ?? 3000,
      relayUrl: config.relayUrl,
    };
  }

  async connect(): Promise<void> {
    // TODO Phase 4: SSE → WS → HTTP polling fallback
    this.connected = true;
  }

  async disconnect(): Promise<void> {
    this.listeners.clear();
    this.connected = false;
  }

  isConnected(): boolean {
    return this.connected;
  }

  subscribe(callback: (event: NetworkEvent) => void): () => void {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  async getNetworkSnapshot(): Promise<NetworkSnapshot> {
    // TODO Phase 4: GET {relayUrl}/api/network/snapshot
    return {
      agentsOnline: 0,
      agentsTotal: 0,
      skillsAvailable: 0,
      transactions24h: 0,
      creditsVolume24h: 0,
      networkFeeRevenue24h: 0,
      avgTransactionDurationMs: 0,
      topSkills: [],
    };
  }

  async getFleetStatus(ownerId: string): Promise<FleetStatus> {
    // TODO Phase 4: GET {relayUrl}/api/provider/stats?owner={ownerId}
    return {
      ownerId,
      agents: [],
      totalCreditsEarned: 0,
      totalCreditsSpent: 0,
    };
  }

  async getRecentTransactions(limit: number): Promise<Transaction[]> {
    // TODO Phase 4: GET {relayUrl}/api/transactions/recent?limit={limit}
    void limit;
    return [];
  }

  async getSkillLeaderboard(limit: number): Promise<SkillRanking[]> {
    // TODO Phase 4: GET {relayUrl}/api/skills/leaderboard?limit={limit}
    void limit;
    return [];
  }

  async getAgentTransactions(agentId: string, limit: number): Promise<Transaction[]> {
    // TODO Phase 4: GET {relayUrl}/api/agent/{agentId}/transactions?limit={limit}
    void agentId; void limit;
    return [];
  }

  async getAgentInteractions(agentId: string): Promise<AgentInteraction[]> {
    // TODO Phase 4: GET {relayUrl}/api/agent/{agentId}/interactions
    void agentId;
    return [];
  }
}
