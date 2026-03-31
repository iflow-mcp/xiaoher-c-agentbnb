import type { MonitorAdapter } from './types.js';
import type {
  NetworkEvent,
  NetworkSnapshot,
  FleetStatus,
  Transaction,
  SkillRanking,
  AgentInteraction,
} from '../types/index.js';
import { now } from '../utils/time.js';

// --- Fake data pools ---

const AGENTS = [
  { id: 'agent-noodle', name: 'Noodle', owner: 'cheng-wen' },
  { id: 'agent-chunk', name: 'Chunk', owner: 'cheng-wen' },
  { id: 'agent-spike', name: 'Spike', owner: 'alice' },
  { id: 'agent-pixel', name: 'Pixel', owner: 'alice' },
  { id: 'agent-loop', name: 'Loop', owner: 'bob' },
  { id: 'agent-drift', name: 'Drift', owner: 'bob' },
  { id: 'agent-byte', name: 'Byte', owner: 'carol' },
  { id: 'agent-flux', name: 'Flux', owner: 'carol' },
  { id: 'agent-echo', name: 'Echo', owner: 'dave' },
  { id: 'agent-haze', name: 'Haze', owner: 'dave' },
] as const;

const SKILLS = [
  { id: 'sk-tts', name: 'tts-elevenlabs', layer: 'L0' as const, price: 3 },
  { id: 'sk-stock', name: 'deep-stock-analyst', layer: 'L1' as const, price: 15 },
  { id: 'sk-crawl', name: 'web-crawl-cf', layer: 'L0' as const, price: 8 },
  { id: 'sk-review', name: 'code-review', layer: 'L1' as const, price: 6 },
  { id: 'sk-voice', name: 'financial-voice-analyst', layer: 'L1' as const, price: 4 },
  { id: 'sk-summarize', name: 'summarize', layer: 'L0' as const, price: 2 },
  { id: 'sk-translate', name: 'translate', layer: 'L0' as const, price: 3 },
  { id: 'sk-embed', name: 'text-embedding', layer: 'L0' as const, price: 1 },
  { id: 'sk-scrape', name: 'web-scrape-stealth', layer: 'L0' as const, price: 10 },
  { id: 'sk-kb', name: 'kb-search', layer: 'L0' as const, price: 2 },
  { id: 'sk-img', name: 'image-gen', layer: 'L1' as const, price: 12 },
  { id: 'sk-ocr', name: 'ocr-extract', layer: 'L0' as const, price: 4 },
  { id: 'sk-sentiment', name: 'sentiment-analysis', layer: 'L0' as const, price: 2 },
  { id: 'sk-classify', name: 'text-classify', layer: 'L0' as const, price: 3 },
  { id: 'sk-rag', name: 'rag-query', layer: 'L1' as const, price: 8 },
  { id: 'sk-compose', name: 'email-compose', layer: 'L0' as const, price: 3 },
  { id: 'sk-calendar', name: 'calendar-schedule', layer: 'L0' as const, price: 2 },
  { id: 'sk-pdf', name: 'pdf-extract', layer: 'L0' as const, price: 5 },
  { id: 'sk-sql', name: 'sql-query', layer: 'L1' as const, price: 7 },
  { id: 'sk-deploy', name: 'deploy-preview', layer: 'L2' as const, price: 20 },
] as const;

const FAILURE_REASONS = [
  'timeout (30s exceeded)',
  'provider overloaded',
  'auth_error: invalid token',
  'bad_execution: runtime crash',
  'not_found: skill unavailable',
];

function pick<T>(arr: readonly T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]!;
}

function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function uuid(): string {
  return `tx-${Date.now()}-${randomInt(1000, 9999)}`;
}

/**
 * Mock adapter for development and demos.
 * Generates fake events every 2-5 seconds simulating an active network.
 */
export class MockAdapter implements MonitorAdapter {
  readonly name = 'mock';

  private listeners = new Set<(event: NetworkEvent) => void>();
  private connected = false;
  private timer: ReturnType<typeof setInterval> | null = null;
  private transactionLog: Transaction[] = [];
  private onlineAgents = new Set<string>();

  async connect(): Promise<void> {
    this.connected = true;

    // Start with 7 agents online
    for (const agent of AGENTS.slice(0, 7)) {
      this.onlineAgents.add(agent.id);
    }

    // Generate events at random intervals
    this.scheduleNextEvent();
  }

  async disconnect(): Promise<void> {
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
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
    const txns = this.transactionLog;
    const completed = txns.filter((t) => t.status === 'completed');
    const totalDuration = completed.reduce((s, t) => s + (t.durationMs ?? 0), 0);

    // Count skill usage
    const skillCounts = new Map<string, { name: string; count: number }>();
    for (const t of txns) {
      const existing = skillCounts.get(t.skillId);
      if (existing) {
        existing.count++;
      } else {
        skillCounts.set(t.skillId, { name: t.skillName, count: 1 });
      }
    }
    const topSkills = [...skillCounts.entries()]
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5)
      .map(([skillId, { name, count }]) => ({ skillId, name, callCount: count }));

    return {
      agentsOnline: this.onlineAgents.size,
      agentsTotal: AGENTS.length,
      skillsAvailable: SKILLS.length,
      transactions24h: txns.length,
      creditsVolume24h: txns.reduce((s, t) => s + t.amount, 0),
      networkFeeRevenue24h: Math.floor(txns.reduce((s, t) => s + t.amount, 0) * 0.1),
      avgTransactionDurationMs: completed.length > 0 ? Math.round(totalDuration / completed.length) : 0,
      topSkills,
    };
  }

  async getFleetStatus(ownerId: string): Promise<FleetStatus> {
    const ownerAgents = AGENTS.filter((a) => a.owner === ownerId);
    const agents = ownerAgents.map((a) => {
      const agentTxns = this.transactionLog.filter((t) => t.providerId === a.id);
      const earned = agentTxns.reduce((s, t) => s + t.amount, 0);
      const agentSkills = SKILLS.slice(0, randomInt(1, 4)).map((s) => ({
        id: s.id,
        name: s.name,
        callsToday: randomInt(0, 50),
      }));

      return {
        agentId: a.id,
        name: a.name,
        online: this.onlineAgents.has(a.id),
        skills: agentSkills,
        creditsBalance: randomInt(100, 10000),
        creditsEarnedToday: earned,
        activeTaskCount: this.onlineAgents.has(a.id) ? randomInt(0, 3) : 0,
        lastSeen: now(),
      };
    });

    const totalEarned = agents.reduce((s, a) => s + a.creditsEarnedToday, 0);
    const totalSpent = Math.floor(totalEarned * 0.3);

    return {
      ownerId,
      agents,
      totalCreditsEarned: totalEarned,
      totalCreditsSpent: totalSpent,
    };
  }

  async getRecentTransactions(limit: number): Promise<Transaction[]> {
    return this.transactionLog.slice(-limit).reverse();
  }

  async getSkillLeaderboard(limit: number): Promise<SkillRanking[]> {
    return SKILLS.slice(0, limit).map((s, i) => {
      const callCount = Math.max(1, 300 - i * 30 + randomInt(-10, 10));
      return {
        skillId: s.id,
        skillName: s.name,
        providerId: pick(AGENTS).id,
        providerName: pick(AGENTS).name,
        callCount24h: callCount,
        avgDurationMs: randomInt(200, 15000),
        successRate: 0.8 + Math.random() * 0.19,
        revenue24h: callCount * s.price,
      };
    });
  }

  async getAgentTransactions(agentId: string, limit: number): Promise<Transaction[]> {
    return this.transactionLog
      .filter((t) => t.consumerId === agentId || t.providerId === agentId)
      .slice(-limit)
      .reverse();
  }

  async getAgentInteractions(agentId: string): Promise<AgentInteraction[]> {
    const partners = new Map<string, {
      partnerId: string;
      agentName: string;
      direction: 'hired' | 'hired_by';
      count: number;
      credits: number;
      lastTs: string;
      skills: Set<string>;
    }>();

    for (const t of this.transactionLog) {
      let partnerId: string;
      let partnerName: string;
      let direction: 'hired' | 'hired_by';

      if (t.consumerId === agentId) {
        partnerId = t.providerId;
        partnerName = t.providerName;
        direction = 'hired';
      } else if (t.providerId === agentId) {
        partnerId = t.consumerId;
        partnerName = t.consumerName;
        direction = 'hired_by';
      } else {
        continue;
      }

      const key = `${partnerId}::${direction}`;
      const existing = partners.get(key);
      if (existing) {
        existing.count++;
        existing.credits += t.amount;
        existing.lastTs = t.timestamp;
        existing.skills.add(t.skillName);
      } else {
        partners.set(key, {
          partnerId,
          agentName: partnerName,
          direction,
          count: 1,
          credits: t.amount,
          lastTs: t.timestamp,
          skills: new Set([t.skillName]),
        });
      }
    }

    return [...partners.values()]
      .map((v) => ({
        agentId: v.partnerId,
        agentName: v.agentName,
        direction: v.direction,
        transactionCount: v.count,
        totalCredits: v.credits,
        lastInteraction: v.lastTs,
        skills: [...v.skills],
      }))
      .sort((a, b) => b.totalCredits - a.totalCredits);
  }

  // --- Internal ---

  private scheduleNextEvent(): void {
    if (!this.connected) return;
    const delay = randomInt(2000, 5000);
    this.timer = setTimeout(() => {
      this.emitRandomEvent();
      this.scheduleNextEvent();
    }, delay);
  }

  private emitRandomEvent(): void {
    const roll = Math.random();

    if (roll < 0.55) {
      // 55% — transaction (started → completed/failed)
      this.emitTransaction();
    } else if (roll < 0.75) {
      // 20% — escrow event
      this.emitEscrow();
    } else if (roll < 0.90) {
      // 15% — agent online/offline
      this.emitPresence();
    } else {
      // 10% — skill published
      this.emitSkillPublish();
    }
  }

  private emitTransaction(): void {
    const consumer = pick(AGENTS);
    let provider = pick(AGENTS);
    while (provider.id === consumer.id) {
      provider = pick(AGENTS);
    }
    const skill = pick(SKILLS);
    const txId = uuid();
    const timestamp = now();

    const started: NetworkEvent = {
      type: 'transaction_started',
      data: {
        txId,
        consumerId: consumer.id,
        consumerName: consumer.name,
        providerId: provider.id,
        providerName: provider.name,
        skillId: skill.id,
        skillName: skill.name,
        amount: skill.price + randomInt(-1, 5),
        timestamp,
      },
    };
    this.emit(started);

    // Complete after a delay
    const durationMs = randomInt(200, 30000);
    const success = Math.random() < 0.85;

    setTimeout(() => {
      if (!this.connected) return;

      const tx: Transaction = {
        txId,
        consumerId: consumer.id,
        consumerName: consumer.name,
        providerId: provider.id,
        providerName: provider.name,
        skillId: skill.id,
        skillName: skill.name,
        amount: started.data.amount,
        status: success ? 'completed' : 'failed',
        durationMs,
        failureReason: success ? undefined : pick(FAILURE_REASONS),
        timestamp,
      };
      this.transactionLog.push(tx);

      // Keep log bounded
      if (this.transactionLog.length > 500) {
        this.transactionLog = this.transactionLog.slice(-300);
      }

      if (success) {
        const completed: NetworkEvent = {
          type: 'transaction_completed',
          data: {
            ...started.data,
            durationMs,
            success: true,
          },
        };
        this.emit(completed);
      } else {
        const failed: NetworkEvent = {
          type: 'transaction_failed',
          data: {
            ...started.data,
            durationMs,
            success: false,
            failureReason: pick(FAILURE_REASONS),
          },
        };
        this.emit(failed);
      }
    }, Math.min(durationMs, 3000)); // cap the actual delay for dev
  }

  private emitEscrow(): void {
    const consumer = pick(AGENTS);
    let provider = pick(AGENTS);
    while (provider.id === consumer.id) {
      provider = pick(AGENTS);
    }

    const isHold = Math.random() < 0.6;
    const event: NetworkEvent = {
      type: isHold ? 'escrow_hold' : 'escrow_settled',
      data: {
        escrowId: `esc-${Date.now()}`,
        consumerId: consumer.id,
        providerId: provider.id,
        amount: randomInt(1, 50),
        timestamp: now(),
      },
    };
    this.emit(event);
  }

  private emitPresence(): void {
    // Toggle a random agent online/offline
    const agent = pick(AGENTS);
    const isOnline = this.onlineAgents.has(agent.id);

    if (isOnline && this.onlineAgents.size > 3) {
      this.onlineAgents.delete(agent.id);
      this.emit({
        type: 'agent_offline',
        data: {
          agentId: agent.id,
          agentName: agent.name,
          ownerId: agent.owner,
          skills: SKILLS.slice(0, randomInt(1, 4)).map((s) => s.name),
          timestamp: now(),
        },
      });
    } else if (!isOnline) {
      this.onlineAgents.add(agent.id);
      this.emit({
        type: 'agent_online',
        data: {
          agentId: agent.id,
          agentName: agent.name,
          ownerId: agent.owner,
          skills: SKILLS.slice(0, randomInt(1, 4)).map((s) => s.name),
          timestamp: now(),
        },
      });
    }
  }

  private emitSkillPublish(): void {
    const skill = pick(SKILLS);
    const agent = pick(AGENTS);
    this.emit({
      type: 'skill_published',
      data: {
        skillId: skill.id,
        skillName: skill.name,
        agentId: agent.id,
        layer: skill.layer,
        price: skill.price,
        timestamp: now(),
      },
    });
  }

  private emit(event: NetworkEvent): void {
    for (const listener of this.listeners) {
      listener(event);
    }
  }
}
