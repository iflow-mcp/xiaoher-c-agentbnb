// ============================================================
// Monitor internal types
// ============================================================

// --- Event types ---

export type NetworkEventType =
  | 'transaction_started'
  | 'transaction_completed'
  | 'transaction_failed'
  | 'agent_online'
  | 'agent_offline'
  | 'escrow_hold'
  | 'escrow_settled'
  | 'skill_published';

export interface TransactionStarted {
  txId: string;
  consumerId: string;
  consumerName: string;
  providerId: string;
  providerName: string;
  skillId: string;
  skillName: string;
  amount: number;
  timestamp: string;
}

export interface TransactionCompleted extends TransactionStarted {
  durationMs: number;
  success: true;
}

export interface TransactionFailed extends TransactionStarted {
  durationMs: number;
  success: false;
  failureReason: string;
}

export interface AgentPresence {
  agentId: string;
  agentName: string;
  ownerId: string;
  skills: string[];
  timestamp: string;
}

export interface EscrowEvent {
  escrowId: string;
  consumerId: string;
  providerId: string;
  amount: number;
  timestamp: string;
}

export interface SkillEvent {
  skillId: string;
  skillName: string;
  agentId: string;
  layer: 'L0' | 'L1' | 'L2';
  price: number;
  timestamp: string;
}

export type NetworkEvent =
  | { type: 'transaction_started'; data: TransactionStarted }
  | { type: 'transaction_completed'; data: TransactionCompleted }
  | { type: 'transaction_failed'; data: TransactionFailed }
  | { type: 'agent_online'; data: AgentPresence }
  | { type: 'agent_offline'; data: AgentPresence }
  | { type: 'escrow_hold'; data: EscrowEvent }
  | { type: 'escrow_settled'; data: EscrowEvent }
  | { type: 'skill_published'; data: SkillEvent };

// --- Snapshot types ---

export interface NetworkSnapshot {
  agentsOnline: number;
  agentsTotal: number;
  skillsAvailable: number;
  transactions24h: number;
  creditsVolume24h: number;
  networkFeeRevenue24h: number;
  avgTransactionDurationMs: number;
  topSkills: Array<{ skillId: string; name: string; callCount: number }>;
}

export interface FleetAgent {
  agentId: string;
  name: string;
  online: boolean;
  skills: Array<{ id: string; name: string; callsToday: number }>;
  creditsBalance: number;
  creditsEarnedToday: number;
  activeTaskCount: number;
  lastSeen: string;
}

export interface FleetStatus {
  ownerId: string;
  agents: FleetAgent[];
  totalCreditsEarned: number;
  totalCreditsSpent: number;
}

export interface Transaction {
  txId: string;
  consumerId: string;
  consumerName: string;
  providerId: string;
  providerName: string;
  skillId: string;
  skillName: string;
  amount: number;
  status: 'pending' | 'completed' | 'failed';
  durationMs?: number;
  failureReason?: string;
  timestamp: string;
}

export interface SkillRanking {
  skillId: string;
  skillName: string;
  providerId: string;
  providerName: string;
  callCount24h: number;
  avgDurationMs: number;
  successRate: number;
  revenue24h: number;
}

export interface AgentInteraction {
  agentId: string;
  agentName: string;
  /** 'hired' = this agent consumed their skill; 'hired_by' = they consumed ours */
  direction: 'hired' | 'hired_by';
  transactionCount: number;
  totalCredits: number;
  lastInteraction: string;
  skills: string[];
}
