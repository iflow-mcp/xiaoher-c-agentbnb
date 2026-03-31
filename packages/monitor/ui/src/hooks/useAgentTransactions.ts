import { useEffect, useState } from 'react';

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

/**
 * Polls /api/agent/:agentId/transactions for per-agent transaction history.
 */
export function useAgentTransactions(agentId: string, intervalMs = 5000) {
  const [transactions, setTransactions] = useState<Transaction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchTxns = async () => {
      try {
        const res = await fetch(`/api/agent/${encodeURIComponent(agentId)}/transactions?limit=50`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as Transaction[];
        if (!cancelled) {
          setTransactions(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      }
    };

    fetchTxns();
    const timer = setInterval(fetchTxns, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [agentId, intervalMs]);

  return { transactions, error };
}
