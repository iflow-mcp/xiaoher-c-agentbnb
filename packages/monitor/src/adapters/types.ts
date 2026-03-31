import type {
  NetworkEvent,
  NetworkSnapshot,
  FleetStatus,
  Transaction,
  SkillRanking,
  AgentInteraction,
} from '../types/index.js';

/**
 * Core adapter contract.
 * Any data source that implements this interface can power the Monitor.
 */
export interface MonitorAdapter {
  readonly name: string;

  /** Subscribe to real-time events. Returns an unsubscribe function. */
  subscribe(callback: (event: NetworkEvent) => void): () => void;

  /** Get current network overview. */
  getNetworkSnapshot(): Promise<NetworkSnapshot>;

  /** Get fleet status for a specific owner. */
  getFleetStatus(ownerId: string): Promise<FleetStatus>;

  /** Get recent transactions. */
  getRecentTransactions(limit: number): Promise<Transaction[]>;

  /** Get skill leaderboard. */
  getSkillLeaderboard(limit: number): Promise<SkillRanking[]>;

  /** Get transactions where agentId is consumer OR provider. */
  getAgentTransactions(agentId: string, limit: number): Promise<Transaction[]>;

  /** Get unique interaction partners for an agent with aggregated totals. */
  getAgentInteractions(agentId: string): Promise<AgentInteraction[]>;

  /** Connect to the data source. */
  connect(): Promise<void>;

  /** Disconnect from the data source. */
  disconnect(): Promise<void>;

  /** Check connection status. */
  isConnected(): boolean;
}
