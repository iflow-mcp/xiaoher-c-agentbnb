import { useEffect, useState } from 'react';

export interface AgentInteraction {
  agentId: string;
  agentName: string;
  direction: 'hired' | 'hired_by';
  transactionCount: number;
  totalCredits: number;
  lastInteraction: string;
  skills: string[];
}

/**
 * Polls /api/agent/:agentId/interactions for interaction partners.
 */
export function useAgentInteractions(agentId: string, intervalMs = 10000) {
  const [interactions, setInteractions] = useState<AgentInteraction[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const fetchInteractions = async () => {
      try {
        const res = await fetch(`/api/agent/${encodeURIComponent(agentId)}/interactions`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = (await res.json()) as AgentInteraction[];
        if (!cancelled) {
          setInteractions(data);
          setError(null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Unknown error');
        }
      }
    };

    fetchInteractions();
    const timer = setInterval(fetchInteractions, intervalMs);

    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [agentId, intervalMs]);

  return { interactions, error };
}
